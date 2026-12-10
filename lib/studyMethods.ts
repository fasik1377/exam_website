/** Study methods and tips shown on the home page and in the student toolkit. */
export type StudyMethod = {
  id: string;
  name: string;
  short: string;
  bestFor: string;
  steps: { title: string; text: string }[];
  example: string;
};

export const METHODS: StudyMethod[] = [
  {
    id: "sq3r",
    name: "SQ3R",
    short: "Survey, Question, Read, Recite, Review",
    bestFor: "Reading a textbook chapter so that it stays with you.",
    steps: [
      { title: "Survey", text: "Spend two or three minutes skimming the chapter: headings, words in bold, diagrams and the summary at the end. Get the map before the journey." },
      { title: "Question", text: "Turn each heading into a question. “Cell division” becomes “How does a cell divide, and why?”" },
      { title: "Read", text: "Read one section at a time and look for the answers to your questions. Slow down at diagrams and worked examples." },
      { title: "Recite", text: "Close the book and answer your questions out loud or on paper, in your own words. Whatever you cannot say, read again." },
      { title: "Review", text: "At the end, and again the next day, go through all your questions without looking. Then practise exam questions on the chapter." },
    ],
    example: "Grade 11 Biology: turn the heading “Mitosis” into “What are the stages of mitosis?”, read the section, then say the four stages without looking.",
  },
  {
    id: "pomodoro",
    name: "Pomodoro technique",
    short: "25 minutes of focus, then a 5 minute break",
    bestFor: "Getting started when you keep putting things off, and staying focused.",
    steps: [
      { title: "Pick one task", text: "Choose a single thing to work on, such as 20 Mathematics questions or one History unit." },
      { title: "Focus for 25 minutes", text: "Put your phone in another room and work until the timer rings. If a thought distracts you, write it down and carry on." },
      { title: "Take a 5 minute break", text: "Stand up, stretch, drink water. Stay away from your phone so the break really rests your mind." },
      { title: "Rest longer after four rounds", text: "After four focus sessions, take a 20 to 30 minute break before you start again." },
    ],
    example: "Two rounds of Mathematics practice before lunch is 50 minutes of real work, and it rarely feels long.",
  },
  {
    id: "active-recall",
    name: "Active recall",
    short: "Test yourself instead of rereading",
    bestFor: "Remembering facts, formulas and definitions.",
    steps: [
      { title: "Learn it once", text: "Read the notes or listen to the lesson carefully, one time." },
      { title: "Close everything", text: "Write down all you remember on a blank page: key points, formulas, examples." },
      { title: "Check and mark the gaps", text: "Compare with your notes and mark what you missed or got wrong in another colour." },
      { title: "Practise the gaps", text: "Answer questions on exactly the parts you missed. Repeat until the page is complete." },
    ],
    example: "After a Chemistry lesson, write the first 20 elements and their symbols from memory, then check against the periodic table.",
  },
  {
    id: "spaced",
    name: "Spaced repetition",
    short: "Review just before you forget",
    bestFor: "Keeping what you learn until the national exam, months away.",
    steps: [
      { title: "Learn it today", text: "Study the topic properly the first time, using SQ3R or active recall." },
      { title: "Review after 1 day", text: "A short review the next day stops most of the forgetting." },
      { title: "Review after 3 days", text: "Test yourself again. It will take less time than the first review." },
      { title: "Then after 1 week and 1 month", text: "Each review makes the memory last longer. Keep a list of topics and the date of the next review." },
    ],
    example: "A History topic learned on Monday: review it on Tuesday, Thursday, the next Monday, and once more a month later.",
  },
  {
    id: "feynman",
    name: "Feynman technique",
    short: "Explain it simply to understand it deeply",
    bestFor: "Ideas that feel confusing, such as laws in physics or theories in economics.",
    steps: [
      { title: "Name the idea", text: "Write the topic at the top of a blank page." },
      { title: "Teach it simply", text: "Explain it in plain words, as if to a Grade 6 student. No copying from the book." },
      { title: "Find where you got stuck", text: "The places where you hesitate are the gaps. Go back to the book for exactly those parts." },
      { title: "Simplify again", text: "Rewrite your explanation shorter and clearer, with an everyday example or a drawing." },
    ],
    example: "Explain Newton’s third law using a person jumping from a small boat onto the shore, and why the boat moves back.",
  },
  {
    id: "exam",
    name: "Exam-day strategy",
    short: "Use every minute of the exam well",
    bestFor: "The national exam itself, and timed practice before it.",
    steps: [
      { title: "Read and plan", text: "Read the instructions, count the questions and work out roughly how many minutes you have for each one." },
      { title: "First pass: the sure ones", text: "Answer every question you are confident about. Do not get stuck: flag hard questions and move on." },
      { title: "Second pass: the flagged ones", text: "Come back to flagged questions. Cross out the choices you know are wrong, then pick the best of the rest." },
      { title: "Last minutes: check", text: "Make sure every answer is marked in the right place. Read words like NOT, EXCEPT and ALWAYS again." },
    ],
    example: "Exam mode on እውቀትNET works the same way: flag questions, and use the answer sheet to see which ones are still empty.",
  },
];

/** "What is your biggest challenge?" choices and the method that helps most. */
export const CHALLENGES: { label: string; method: string }[] = [
  { label: "I forget what I read", method: "sq3r" },
  { label: "I can't focus or I keep putting it off", method: "pomodoro" },
  { label: "I reread my notes but still get questions wrong", method: "active-recall" },
  { label: "I understand in class but forget later", method: "spaced" },
  { label: "Some topics just don't make sense", method: "feynman" },
  { label: "I run out of time in exams", method: "exam" },
];

export const TIPS: string[] = [
  "Little and often beats cramming. Ten questions a day adds up to 3,650 in a year.",
  "Read every explanation, even when you got the answer right. That is where the learning sticks.",
  "Keep your phone in another room while you study. Even a silent phone on the desk pulls your attention.",
  "Study your hardest subject when you are most alert, usually in the morning.",
  "Sleep well before an exam. Your brain stores what you learned while you sleep.",
  "Mix subjects in one session. Switching topics helps you remember more.",
  "Before you read a chapter, look at the questions at the end of it first.",
  "Keep a list of your mistakes and go through it once a week.",
  "Teach a friend what you learned today. If you can explain it, you know it.",
  "For Mathematics and Physics, solve problems yourself. Reading worked examples is not enough.",
  "Draw it: diagrams, timelines and mind maps are easier to remember than lines of text.",
  "Past national exam questions show what is asked most often. Practise them regularly.",
  "Plan tomorrow tonight: write down the three things you will study.",
  "Stuck for more than ten minutes? Flag it, move on, and ask a teacher in Messages.",
  "Read each question twice and underline words like NOT, EXCEPT and ALWAYS.",
  "Practise against the clock now so that exam day feels familiar.",
  "Eat breakfast and drink water. A hungry, thirsty brain does not focus well.",
  "Write key formulas on a small card and read it while you wait or travel.",
  "Study with a friend once a week and quiz each other.",
  "Take a short walk between study sessions. Moving helps you think.",
  "Learn new English words inside a sentence, not on their own.",
  "Spend ten minutes before bed going over what you studied that day.",
];

/** One tip per calendar day (offset lets the student flip through them). */
export function tipFor(date: Date, offset = 0) {
  const day = Math.floor(date.getTime() / 86_400_000);
  return TIPS[(((day + offset) % TIPS.length) + TIPS.length) % TIPS.length];
}
