const normalizeText = (text) => {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const countWords = (text) => {
  if (!text) return 0;
  return text.trim().split(/\s+/).length;
};

const evaluateAnswer = (answer, keywords, maxScore = 10) => {
  const normalizedAnswer = normalizeText(answer);
  const matchedKeywords = [];

  keywords.forEach(keyword => {
    const normalizedKeyword = normalizeText(keyword);
    if (normalizedAnswer.includes(normalizedKeyword)) {
      matchedKeywords.push(keyword);
    }
  });

  const matchRatio = keywords.length > 0
    ? matchedKeywords.length / keywords.length
    : 0;

  let baseScore = matchRatio * maxScore;

  const wordCount = countWords(answer);
  if (wordCount > 20) {
    baseScore += 1;
  }

  const finalScore = Math.min(baseScore, maxScore + 1);

  return {
    score: Math.round(finalScore * 10) / 10,
    matchedKeywords,
    totalKeywords: keywords.length,
    wordCount
  };
};

const calculateFinalScore = (answers) => {
  if (!answers || answers.length === 0) return 0;

  const difficultyWeights = {
    easy: 1,
    medium: 2,
    hard: 3
  };

  let totalWeightedScore = 0;
  let totalWeights = 0;

  answers.forEach(answer => {
    const weight = difficultyWeights[answer.difficulty] || 1;
    totalWeightedScore += (answer.score || 0) * weight;
    totalWeights += weight;
  });

  if (totalWeights === 0) return 0;

  const finalScore = (totalWeightedScore / totalWeights);
  return Math.round(finalScore * 10) / 10;
};

export { evaluateAnswer, calculateFinalScore, normalizeText, countWords };