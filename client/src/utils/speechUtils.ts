// Web Speech API - Text-to-Speech for narration

export const playGameNarration = (language: "ja" | "en") => {
  // Check if speechSynthesis is available
  if (!window.speechSynthesis) {
    console.warn("Speech Synthesis API not available");
    return;
  }
  
  // Cancel any ongoing speech
  window.speechSynthesis.cancel();
  
  const texts = {
    ja: "スピノサウルスが落ちてくる数字をキャッチして計算を完成させるゲームです。目標の数字になるように数字をキャッチしてください。最初は足し算、次は引き算です。がんばってね！",
    en: "Help your Spinosaurus catch falling numbers to complete math problems. Catch the right digit to match the target number. First you'll do addition, then subtraction. Good luck!"
  };
  
  const utterance = new SpeechSynthesisUtterance(texts[language]);
  utterance.lang = language === "ja" ? "ja-JP" : "en-US";
  utterance.rate = language === "ja" ? 0.9 : 1;
  utterance.pitch = 1;
  utterance.volume = 0.7;
  
  window.speechSynthesis.speak(utterance);
};

export const getLanguageLabel = (lang: "ja" | "en") => {
  return lang === "ja" ? "日本語" : "English";
};
