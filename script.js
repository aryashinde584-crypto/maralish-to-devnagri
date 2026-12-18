import { supabase } from './lib/supabase/client.js';

const wordMap = {
  "aaj":"आज", "movie":"मूवी", "khup":"खूप", "chhan":"छान", "chan":"छान",
  "chaan":"छान", "hoti":"होती", "hota":"होता", "mala":"मला", "ha":"हा",
  "he":"हे", "experience":"अनुभव", "vait":"वाईट", "vatla":"वाटला",
  "mi":"मी", "college":"कॉलेज", "la":"ला", "jat":"जात", "aahe":"आहे",
  "majha":"माझा", "divas":"दिवस", "changla":"चांगला", "mast":"मस्त",
  "boring":"बोरिंग", "lecture":"लेक्चर", "nahi":"नाही", "avdla":"आवडला",
  "avdat":"आवडत", "traffic":"ट्रॅफिक", "kami":"कमी", "super":"सुपर"
};

const positiveWords = [
  "chhan", "chan", "chaan", "changla", "mast", "super",
  "avdla", "happy", "good", "great", "beautiful"
];

const negativeWords = [
  "vait", "boring", "bad", "bekar", "nahi",
  "problem", "sad", "worst", "disappointed"
];

function convertToDevanagari(text) {
  return text.toLowerCase().split(/(\s+)/).map(part => {
    const clean = part.replace(/[.,!?]/g, "");
    const converted = wordMap[clean];
    return converted ? part.replace(clean, converted) : part;
  }).join("");
}

function getSentiment(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) || [];

  let positive = words.filter(word =>
    positiveWords.includes(word)
  ).length;

  let negative = words.filter(word =>
    negativeWords.includes(word)
  ).length;

  if (positive > negative) return "Positive";
  if (negative > positive) return "Negative";

  return "Neutral";
}

const sentenceBox = document.getElementById("sentence");

if (sentenceBox) {

  // Example sentence buttons
  document.querySelectorAll(".example").forEach(button => {
    button.addEventListener("click", () => {
      sentenceBox.value = button.dataset.text;
    });
  });

  // Analyze button
  document.getElementById("analyzeBtn").addEventListener("click", async () => {

    const text = sentenceBox.value.trim();

    if (!text) {
      alert("Please enter a sentence first.");
      return;
    }

    // Perform sentiment analysis
    const sentiment = getSentiment(text);

    // Convert Maralish to Devanagari
    const devanagariText = convertToDevanagari(text);

    // Display results
    document.getElementById("originalOutput").textContent = text;

    document.getElementById("marathiOutput").textContent = devanagariText;

    const sentimentHeading = document.getElementById("sentimentOutput");
    const description = document.getElementById("sentimentDescription");
    const emoji = document.getElementById("sentimentEmoji");

    sentimentHeading.textContent = sentiment;
    sentimentHeading.className = sentiment.toLowerCase();

    if (sentiment === "Positive") {
      description.textContent = "Positive words were found in the sentence.";
      emoji.textContent = "😊";

    } else if (sentiment === "Negative") {
      description.textContent = "Negative words were found in the sentence.";
      emoji.textContent = "☹️";

    } else {
      description.textContent = "No clear positive or negative keyword was found.";
      emoji.textContent = "😐";
    }

    document.getElementById("results").hidden = false;

    console.log("Maralish AI JavaScript is working!");

    // Save analysis to Supabase
    const { error } = await supabase
      .from('sentiment_analysis')
      .insert({
        original_text: text,
        devanagari_text: devanagariText,
        sentiment: sentiment,
        model_used: 'Rule-Based Sentiment Analysis'
      });

    if (error) {
      console.error("Error saving analysis:", error.message);
      alert("Analysis completed, but saving to database failed.");

    } else {
      console.log("Analysis saved successfully!");
    }

  });
}