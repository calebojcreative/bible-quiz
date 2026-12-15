import { useState } from "react";

const ResultsScreen = ({
  score,
  total,
  answerHistory,
  difficulty,
  stats,
  personalBestUpdate,
  onRestart,
  onHome,
}) => {
  const [showReview, setShowReview] = useState(false);

  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const incorrect = total - score;

  const getGrade = () => {
    if (percentage >= 95) return "A+";
    if (percentage >= 90) return "A";
    if (percentage >= 80) return "B";
    if (percentage >= 70) return "C";
    if (percentage >= 60) return "D";
    if (percentage >= 50) return "E";
    return "F";
  };

  const getPerformance = () => {
    if (percentage >= 90) {
      return {
        title: "Outstanding!",
        message: "Your knowledge of Scripture is impressive. Keep it up!",
        icon: "🏆",
      };
    }

    if (percentage >= 70) {
      return {
        title: "Well Done!",
        message: "You have a good understanding of the Bible. Keep growing!",
        icon: "🌟",
      };
    }

    if (percentage >= 50) {
      return {
        title: "Good Effort!",
        message: "You're making progress. Keep studying and learning!",
        icon: "📖",
      };
    }

    return {
      title: "Keep Learning!",
      message: "Every attempt is an opportunity to grow in God's Word.",
      icon: "🌱",
    };
  };

  const performance = getPerformance();
  const grade = getGrade();

  const difficultyRecord = stats.difficultyRecords[difficulty];

  const averagePerformance =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  const previousBestPercentage =
    personalBestUpdate.previousBestTotal > 0
      ? Math.round(
          (personalBestUpdate.previousBestScore /
            personalBestUpdate.previousBestTotal) *
            100,
        )
      : 0;

  return (
    <main className="results-screen">
      <div className="results-card">
        <div className="results-icon">{performance.icon}</div>

        <p className="results-label">QUIZ COMPLETED</p>

        <h1>{performance.title}</h1>

        <p className="results-message">{performance.message}</p>

        <div className="score-circle">
          <strong>{percentage}%</strong>
          <span>Your Score</span>
        </div>

        <div className="grade-display">
          <span>PERFORMANCE GRADE</span>
          <strong>{grade}</strong>
        </div>

        <div className="results-stats">
          <div>
            <strong>{score}</strong>
            <span>Correct Answers</span>
          </div>

          <div>
            <strong>{incorrect}</strong>
            <span>Incorrect Answers</span>
          </div>

          <div>
            <strong>{total}</strong>
            <span>Total Questions</span>
          </div>
        </div>

        <section className="accuracy-breakdown">
          <div className="accuracy-header">
            <h2>Accuracy Breakdown</h2>
            <span>{percentage}% accuracy</span>
          </div>

          <div className="accuracy-track">
            <div
              className="accuracy-correct"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="accuracy-legend">
            <span>Correct: {score}</span>
            <span>Incorrect: {incorrect}</span>
          </div>
        </section>

        <section className="personal-best-card">
          {personalBestUpdate.isNewBest && (
            <p className="new-record-label">🏆 NEW PERSONAL BEST!</p>
          )}

          <h2>
            {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Record
          </h2>

          <div className="personal-best-score">
            <strong>
              {difficultyRecord.bestScore}/{difficultyRecord.bestTotal}
            </strong>
            <span>Best Score</span>
          </div>

          <div className="personal-best-details">
            <span>Attempts: {difficultyRecord.attempts}</span>
            <span>
              Previous best:{" "}
              {personalBestUpdate.previousBestTotal > 0
                ? `${personalBestUpdate.previousBestScore}/${personalBestUpdate.previousBestTotal} (${previousBestPercentage}%)`
                : "No previous record"}
            </span>
          </div>
        </section>

        <section className="overall-performance">
          <h2>Overall Performance</h2>

          <div className="overall-performance-grid">
            <div>
              <strong>{stats.completedQuizzes}</strong>
              <span>Quizzes Completed</span>
            </div>

            <div>
              <strong>{averagePerformance}%</strong>
              <span>Average Accuracy</span>
            </div>

            <div>
              <strong>{stats.totalCorrect}</strong>
              <span>Total Correct</span>
            </div>
          </div>
        </section>

        <button
          className="review-toggle-button"
          onClick={() => setShowReview((previous) => !previous)}
        >
          {showReview ? "Hide Answer Review ↑" : "Review Answers ↓"}
        </button>

        {showReview && (
          <section className="answer-review">
            <h2>Answer Review</h2>

            {answerHistory.map((item, index) => (
              <article className="review-item" key={index}>
                <div className="review-item-header">
                  <span>Question {index + 1}</span>

                  <span
                    className={
                      item.isCorrect
                        ? "review-status review-correct"
                        : "review-status review-incorrect"
                    }
                  >
                    {item.isCorrect
                      ? "Correct"
                      : item.selectedAnswer === null
                        ? "Unanswered"
                        : "Incorrect"}
                  </span>
                </div>

                <h3>{item.question}</h3>

                <p className="review-user-answer">
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer ?? "Not answered (Time expired)"}
                  </strong>
                </p>

                <p className="review-correct-answer">
                  Correct answer: <strong>{item.correctAnswer}</strong>
                </p>

                <p className="review-reference">
                  Biblical reference: {item.reference}
                </p>
              </article>
            ))}
          </section>
        )}

        <div className="results-actions">
          <button className="restart-button" onClick={onRestart}>
            Try Again ↻
          </button>

          <button className="home-button" onClick={onHome}>
            Back to Home
          </button>
        </div>

        <p className="results-footer">
          Keep studying. Keep growing. Keep the faith.
        </p>
      </div>
    </main>
  );
};

export default ResultsScreen;
