import { questionBank } from "../src/data/bibleQuizData.js";

const errors = [];
const warnings = [];

const validDifficulties = ["easy", "medium", "hard"];
const difficultyCounts = {
  easy: 0,
  medium: 0,
  hard: 0,
};

const questionIds = new Set();
const questionTexts = new Set();

questionBank.forEach((question, index) => {
  const questionNumber = index + 1;

  // Check for missing or duplicate IDs
  if (question.id === undefined || question.id === null) {
    errors.push(`Question ${questionNumber}: Missing ID.`);
  } else if (questionIds.has(question.id)) {
    errors.push(`Question ${questionNumber}: Duplicate ID ${question.id}.`);
  } else {
    questionIds.add(question.id);
  }

  // Check difficulty
  if (!validDifficulties.includes(question.difficulty)) {
    errors.push(
      `Question ${questionNumber}: Invalid difficulty "${question.difficulty}".`,
    );
  } else {
    difficultyCounts[question.difficulty]++;
  }

  // Check required fields
  if (!question.question?.trim()) {
    errors.push(`Question ${questionNumber}: Missing question text.`);
  }

  if (!question.correctAnswer?.trim()) {
    errors.push(`Question ${questionNumber}: Missing correct answer.`);
  }

  if (!question.reference?.trim()) {
    errors.push(`Question ${questionNumber}: Missing Bible reference.`);
  }

  // Check incorrect answers
  if (
    !Array.isArray(question.incorrectAnswers) ||
    question.incorrectAnswers.length !== 3
  ) {
    errors.push(
      `Question ${questionNumber}: Must have exactly 3 incorrect answers.`,
    );
  } else {
    const allAnswers = [question.correctAnswer, ...question.incorrectAnswers];

    const normalizedAnswers = allAnswers.map((answer) =>
      typeof answer === "string" ? answer.trim().toLowerCase() : "",
    );

    if (normalizedAnswers.some((answer) => !answer)) {
      errors.push(
        `Question ${questionNumber}: One or more answer options are empty.`,
      );
    }

    if (new Set(normalizedAnswers).size !== normalizedAnswers.length) {
      errors.push(
        `Question ${questionNumber}: Contains duplicate answer options.`,
      );
    }
  }

  // Check for duplicate question text
  if (question.question?.trim()) {
    const normalizedQuestion = question.question.trim().toLowerCase();

    if (questionTexts.has(normalizedQuestion)) {
      warnings.push(
        `Question ${questionNumber}: Duplicate question text detected.`,
      );
    } else {
      questionTexts.add(normalizedQuestion);
    }
  }
});

// Check total question count
if (questionBank.length !== 100) {
  errors.push(`Expected 100 questions, but found ${questionBank.length}.`);
}

// Check difficulty distribution
const expectedCounts = {
  easy: 40,
  medium: 35,
  hard: 25,
};

Object.keys(expectedCounts).forEach((difficulty) => {
  if (difficultyCounts[difficulty] !== expectedCounts[difficulty]) {
    errors.push(
      `${difficulty.toUpperCase()}: Expected ${expectedCounts[difficulty]}, found ${difficultyCounts[difficulty]}.`,
    );
  }
});

// Display results
console.log("\n===== BIBLE QUIZ DATA VALIDATION =====");

console.log(`Total questions: ${questionBank.length}`);
console.log("Difficulty distribution:", difficultyCounts);

if (errors.length === 0) {
  console.log("\nSUCCESS: No validation errors found!");
} else {
  console.log(`\n${errors.length} ERROR(S) FOUND:`);

  errors.forEach((error) => {
    console.error("❌", error);
  });
}

if (warnings.length > 0) {
  console.log(`\n${warnings.length} WARNING(S):`);

  warnings.forEach((warning) => {
    console.warn("⚠️", warning);
  });
}

console.log("\n===== VALIDATION COMPLETE =====");
