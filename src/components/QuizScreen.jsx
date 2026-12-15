import { useEffect, useMemo, useRef, useState } from "react";
import { questionBank, quizSettings } from "../data/bibleQuizData";

const TOTAL_QUIZ_TIME = 20 * 60;
const TIMEOUT_COUNTDOWN = 5;

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }

  return shuffled;
};

const QuizScreen = ({ difficulty, onFinish, onExit }) => {
  const settings = quizSettings[difficulty];

  const questions = useMemo(() => {
    return shuffleArray(
      questionBank.filter((question) => question.difficulty === difficulty),
    )
      .slice(0, settings.questionCount)
      .map((question) => ({
        ...question,
        options: shuffleArray([
          question.correctAnswer,
          ...question.incorrectAnswers,
        ]),
      }));
  }, [difficulty, settings.questionCount]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(settings.timePerQuestion);

  const [totalTimeLeft, setTotalTimeLeft] = useState(TOTAL_QUIZ_TIME);
  const [timeoutCountdown, setTimeoutCountdown] = useState(null);
  const [answerHistory, setAnswerHistory] = useState([]);

  const finishedRef = useRef(false);
  const latestStateRef = useRef(null);
  const nextQuestionRef = useRef(null);

  const currentQuestion = questions[questionIndex];

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  const createAnswerRecord = (question, answer) => ({
    question: question.question,
    selectedAnswer: answer === "TIME_UP" ? null : answer,
    correctAnswer: question.correctAnswer,
    reference: question.reference,
    isCorrect: answer === question.correctAnswer,
  });

  const finishQuiz = (history) => {
    if (finishedRef.current) return;

    finishedRef.current = true;

    const finalScore = history.filter((item) => item.isCorrect).length;

    onFinish(finalScore, questions.length, history);
  };

  // Keep the latest quiz information available to timer callbacks.
  latestStateRef.current = {
    answerHistory,
    questions,
    questionIndex,
    selectedAnswer,
    currentQuestion,
  };

  // GLOBAL QUIZ TIMER
  useEffect(() => {
    const timer = setInterval(() => {
      setTotalTimeLeft((previousTime) => Math.max(previousTime - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // END QUIZ WHEN GLOBAL TIMER EXPIRES
  useEffect(() => {
    if (totalTimeLeft !== 0 || finishedRef.current) return;

    const latest = latestStateRef.current;

    const completedHistory = [
      ...latest.answerHistory,
      createAnswerRecord(latest.currentQuestion, latest.selectedAnswer),
      ...latest.questions
        .slice(latest.questionIndex + 1)
        .map((question) => createAnswerRecord(question, null)),
    ];

    finishQuiz(completedHistory);
  }, [totalTimeLeft]);

  // INDIVIDUAL QUESTION TIMER
  useEffect(() => {
    if (selectedAnswer !== null || finishedRef.current) return;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => Math.max(previousTime - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [questionIndex, selectedAnswer]);

  // START FIVE-SECOND COUNTDOWN WHEN QUESTION EXPIRES
  useEffect(() => {
    if (timeLeft === 0 && selectedAnswer === null) {
      setSelectedAnswer("TIME_UP");
      setTimeoutCountdown(TIMEOUT_COUNTDOWN);
    }
  }, [timeLeft, selectedAnswer]);

  // AUTOMATICALLY MOVE TO NEXT QUESTION AFTER FIVE SECONDS
  useEffect(() => {
    if (timeoutCountdown === null || finishedRef.current) return;

    if (timeoutCountdown === 0) {
      nextQuestionRef.current?.();
      return;
    }

    const timer = setTimeout(() => {
      setTimeoutCountdown((previousTime) => previousTime - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeoutCountdown]);

  const handleAnswerSelect = (answer) => {
    if (selectedAnswer !== null || finishedRef.current) return;

    setSelectedAnswer(answer);

    if (answer === currentQuestion.correctAnswer) {
      setScore((previousScore) => previousScore + 1);
    }
  };

  const handleNextQuestion = () => {
    if (finishedRef.current) return;

    const answerRecord = createAnswerRecord(currentQuestion, selectedAnswer);

    const updatedHistory = [...answerHistory, answerRecord];

    if (questionIndex === questions.length - 1) {
      finishQuiz(updatedHistory);
      return;
    }

    setAnswerHistory(updatedHistory);
    setQuestionIndex((previousIndex) => previousIndex + 1);
    setSelectedAnswer(null);
    setTimeLeft(settings.timePerQuestion);
    setTimeoutCountdown(null);
  };

  // Always let the countdown call the latest version of this function.
  nextQuestionRef.current = handleNextQuestion;

  const getOptionClass = (option) => {
    if (selectedAnswer === null) return "answer-option";

    if (option === currentQuestion.correctAnswer) {
      return "answer-option correct-answer";
    }

    if (option === selectedAnswer) {
      return "answer-option incorrect-answer";
    }

    return "answer-option disabled-answer";
  };

  const progress = ((questionIndex + 1) / questions.length) * 100;

  return (
    <main className="quiz-screen">
      <div className="quiz-container">
        <div className="quiz-header">
          <button className="back-button" onClick={onExit}>
            ← Exit Quiz
          </button>

          <span className="quiz-difficulty">
            {difficulty.toUpperCase()} LEVEL
          </span>
        </div>

        <div className="global-timer">
          <span>TOTAL QUIZ TIME</span>

          <strong className={totalTimeLeft <= 60 ? "timer-warning" : ""}>
            {formatTime(totalTimeLeft)}
          </strong>
        </div>

        <div className="quiz-progress">
          <div className="quiz-progress-info">
            <span>
              Question {questionIndex + 1} of {questions.length}
            </span>

            <span>Score: {score}</span>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="quiz-timer">
          <span>QUESTION TIME</span>

          <strong className={timeLeft <= 5 ? "timer-warning" : ""}>
            {timeLeft}s
          </strong>
        </div>

        <section className="question-card">
          <p className="question-number">QUESTION {questionIndex + 1}</p>

          <h1>{currentQuestion.question}</h1>

          <div className="answer-options">
            {currentQuestion.options.map((option, index) => (
              <button
                key={option}
                className={getOptionClass(option)}
                onClick={() => handleAnswerSelect(option)}
                disabled={selectedAnswer !== null}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>

                {selectedAnswer !== null &&
                  option === currentQuestion.correctAnswer && (
                    <span className="answer-indicator">✓</span>
                  )}

                {selectedAnswer === option &&
                  option !== currentQuestion.correctAnswer && (
                    <span className="answer-indicator">✕</span>
                  )}
              </button>
            ))}
          </div>

          {selectedAnswer !== null && (
            <div className="answer-feedback">
              <h3>
                {selectedAnswer === "TIME_UP"
                  ? "Time is up!"
                  : selectedAnswer === currentQuestion.correctAnswer
                    ? "Correct answer!"
                    : "Not quite!"}
              </h3>

              <p>
                {selectedAnswer === "TIME_UP"
                  ? `The correct answer is ${currentQuestion.correctAnswer}.`
                  : selectedAnswer === currentQuestion.correctAnswer
                    ? "Well done! You got it right."
                    : `The correct answer is ${currentQuestion.correctAnswer}.`}
              </p>

              <p className="bible-reference">
                Biblical reference: {currentQuestion.reference}
              </p>

              {selectedAnswer === "TIME_UP" ? (
                <p className="timeout-countdown">
                  Moving to the next question in{" "}
                  <strong>{timeoutCountdown}</strong> seconds...
                </p>
              ) : (
                <button
                  className="next-question-button"
                  onClick={handleNextQuestion}
                >
                  {questionIndex === questions.length - 1
                    ? "Finish Quiz"
                    : "Next Question →"}
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default QuizScreen;
