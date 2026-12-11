import { ObjectId } from "mongodb";
import { apiError, cleanString, readJson } from "@/lib/api";
import { ensureDatabase, requireUser } from "@/lib/auth";
import { getSettings, hasFullAccess } from "@/lib/settings";
import { getDb } from "@/lib/db";
import type { DbQuestion } from "@/lib/types";
import { findSubject } from "@/lib/subjectStore";
import { gradeRange, gradesOf, type Grade } from "@/lib/subjects";

export async function GET(request: Request) {
  try {
    await ensureDatabase();
    // Questions are only for signed-in accounts (students practise, teachers preview).
    const auth = await requireUser(); if (auth.error) return auth.error;
    const url = new URL(request.url);
    const filter: Record<string, unknown> = { published: true };
    const grade = cleanString(url.searchParams.get("grade"), 30);
    const subject = cleanString(url.searchParams.get("subject"), 60);
    const unit = cleanString(url.searchParams.get("unit"), 60);
    const year = cleanString(url.searchParams.get("year"), 30);
    if (grade) filter.grade = grade;
    if (subject) filter.subject = subject;
    if (unit && unit !== "All topics") filter.unit = unit;
    if (year) filter.year = year;
    const [all, user, settings] = await Promise.all([
      (await getDb()).collection<DbQuestion>("questions").find(filter).sort({ createdAt: 1 }).limit(100).toArray(),
      Promise.resolve(auth.user),
      getSettings(),
    ]);
    // With payment on, free students and visitors get only the free questions and no explanations.
    const full = hasFullAccess(user, settings);
    // Every student gets their own order (stable for them, so reloading doesn't reveal more free questions).
    const ordered = user?.role === "student" ? shuffled(all, `${user.id}|${grade}|${subject}`) : all;
    const questions = full ? ordered : ordered.slice(0, settings.freeQuestions);
    return Response.json({
      limited: !full, total: all.length, freeQuestions: settings.freeQuestions, paymentRequired: settings.paymentRequired,
      questions: questions.map((q) => ({ id: q._id?.toString(), subject: q.subject, grade: q.grade, unit: q.unit, year: q.year, type: q.type ?? "mcq", passage: q.passage ?? "", question: q.prompt, choices: q.choices, answer: q.correctAnswer, explanation: full ? q.explanation : "", teacher: q.teacherName })),
    });
  } catch (error) { return apiError(error); }
}

/** Deterministic Fisher–Yates shuffle: the same seed always gives the same order. */
function shuffled<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const random = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

type Defaults = { subject: string; grade: string; unit: string; year: string };

/** Validates one incoming question; returns an error message or the document to insert. */
function toQuestion(input: Record<string, unknown>, defaults: Defaults, teacher: { id: string; name: string }): Omit<DbQuestion, "_id"> | string {
  const type = input.type === "truefalse" ? "truefalse" : "mcq";
  const choices = type === "truefalse" ? ["True", "False"] : Array.isArray(input.choices) ? input.choices.map((item: unknown) => cleanString(item, 1500)) : [];
  const correctAnswer = Number(input.correctAnswer);
  const now = new Date();
  const question: Omit<DbQuestion, "_id"> = {
    subject: cleanString(input.subject, 60) || defaults.subject, grade: cleanString(input.grade, 30) || defaults.grade,
    unit: cleanString(input.unit, 60) || defaults.unit, year: cleanString(input.year, 30) || defaults.year,
    type, passage: cleanString(input.passage, 20000), prompt: cleanString(input.question ?? input.prompt, 10000), choices, correctAnswer, explanation: cleanString(input.explanation, 10000),
    teacherName: teacher.name, createdBy: new ObjectId(teacher.id), published: input.published !== false, createdAt: now, updatedAt: now,
  };
  if (!question.subject || !question.grade) return "Choose a subject and grade";
  if (!question.prompt) return "Question text is missing";
  if (choices.length < 2 || choices.length > 8 || choices.some((c) => !c)) return "Each question needs 2–8 non-empty choices";
  if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= choices.length) return type === "truefalse" ? "Choose True or False" : "Select the correct answer";
  return question;
}

/** Publishes one question, or a batch: { questions: [...], subject, grade, unit, year }. */
export async function POST(request: Request) {
  try {
    const auth = await requireUser(["admin", "super-admin"]);
    if (auth.error) return auth.error;
    const body = await readJson(request);
    const defaults: Defaults = { subject: auth.user.role === "admin" ? auth.user.subject ?? "" : cleanString(body.subject, 60), grade: cleanString(body.grade, 30), unit: cleanString(body.unit, 60), year: cleanString(body.year, 30) };
    const items = Array.isArray(body.questions) ? (body.questions as Record<string, unknown>[]) : [body];
    if (!items.length || items.length > 300) return Response.json({ error: "Send between 1 and 300 questions" }, { status: 400 });
    const docs: Omit<DbQuestion, "_id">[] = [];
    for (const [index, item] of items.entries()) {
      const result = toQuestion(item && typeof item === "object" ? item : {}, defaults, auth.user);
      if (typeof result === "string") return Response.json({ error: items.length > 1 ? `Question ${index + 1}: ${result}` : result, index }, { status: 400 });
      // Teachers can only publish in their own subject; anyone else must pick an existing subject.
      if (auth.user.role !== "admin" && !(await findSubject(result.subject, { includeHidden: true }))) {
        return Response.json({ error: `Unknown subject "${result.subject}"` }, { status: 400 });
      }
      if (auth.user.role === "admin") {
        if (!auth.user.subject) return Response.json({ error: "Your account has no subject yet. Ask the platform administrator to assign one." }, { status: 409 });
        result.subject = auth.user.subject;
      }
      // The grade must be one of Grades 9–12 that this subject is taught in.
      const allowed = gradesOf(await findSubject(result.subject, { includeHidden: true }));
      if (!allowed.includes(result.grade as Grade)) {
        return Response.json({ error: `${result.subject} is offered for ${gradeRange(allowed)} — choose one of those grades`, index }, { status: 400 });
      }
      docs.push(result);
    }
    const result = await (await getDb()).collection<DbQuestion>("questions").insertMany(docs);
    return Response.json({ inserted: result.insertedCount, id: result.insertedIds[0]?.toString() }, { status: 201 });
  } catch (error) { return apiError(error); }
}

/**
 * Edit a question ({ id, question, choices, correctAnswer, ... }) or hide/publish it ({ id, published }).
 * Teachers: their own questions only; super admin: any.
 */
export async function PATCH(request: Request) {
  try {
    const auth = await requireUser(["admin", "super-admin"]); if (auth.error) return auth.error;
    const body = await readJson(request);
    const id = cleanString(body.id, 40);
    if (!ObjectId.isValid(id)) return Response.json({ error: "Invalid update" }, { status: 400 });
    const filter = { _id: new ObjectId(id), ...(auth.user.role === "admin" ? { createdBy: new ObjectId(auth.user.id) } : {}) };
    if (body.question !== undefined) return editQuestion(filter, body, auth.user);
    if (typeof body.published !== "boolean") return Response.json({ error: "Invalid update" }, { status: 400 });
    const result = await (await getDb()).collection("questions").updateOne(filter, { $set: { published: body.published, updatedAt: new Date() } });
    if (!result.matchedCount) return Response.json({ error: "You can only change your own questions" }, { status: 403 });
    return Response.json({ ok: true });
  } catch (error) { return apiError(error); }
}

/** Saves an edited question. Subject, author and publish state stay as they are. */
async function editQuestion(filter: { _id: ObjectId }, body: Record<string, unknown>, user: { id: string; name: string }) {
  const db = await getDb();
  const current = await db.collection<DbQuestion>("questions").findOne(filter);
  if (!current) return Response.json({ error: "You can only edit your own questions" }, { status: 403 });
  const next = toQuestion({ ...body, subject: current.subject }, { subject: current.subject, grade: current.grade, unit: current.unit, year: current.year }, user);
  if (typeof next === "string") return Response.json({ error: next }, { status: 400 });
  const allowed = gradesOf(await findSubject(current.subject, { includeHidden: true }));
  if (!allowed.includes(next.grade as Grade)) return Response.json({ error: `${current.subject} is offered for ${gradeRange(allowed)} — choose one of those grades` }, { status: 400 });
  const changes = { type: next.type, passage: next.passage ?? "", prompt: next.prompt, choices: next.choices, correctAnswer: next.correctAnswer, explanation: next.explanation, grade: next.grade, unit: next.unit, year: next.year, updatedAt: new Date() };
  await db.collection<DbQuestion>("questions").updateOne({ _id: current._id }, { $set: changes });
  // If the correct answer changed, re-mark students' earlier answers so their scores stay right.
  if (next.correctAnswer !== current.correctAnswer || next.type !== (current.type ?? "mcq")) {
    await db.collection("attempts").updateMany({ questionId: current._id, timedOut: { $ne: true } }, [{ $set: { correct: { $eq: ["$selectedAnswer", next.correctAnswer] } } }]);
  }
  return Response.json({ ok: true });
}

/** Delete a question (and its practice answers). Teachers: their own only; super admin: any. */
export async function DELETE(request: Request) {
  try {
    const auth = await requireUser(["admin", "super-admin"]); if (auth.error) return auth.error;
    const id = new URL(request.url).searchParams.get("id") ?? "";
    if (!ObjectId.isValid(id)) return Response.json({ error: "Question not found" }, { status: 404 });
    const db = await getDb();
    const filter = { _id: new ObjectId(id), ...(auth.user.role === "admin" ? { createdBy: new ObjectId(auth.user.id) } : {}) };
    const result = await db.collection("questions").deleteOne(filter);
    if (!result.deletedCount) return Response.json({ error: "You can only delete your own questions" }, { status: 403 });
    await db.collection("attempts").deleteMany({ questionId: new ObjectId(id) });
    return Response.json({ ok: true });
  } catch (error) { return apiError(error); }
}
