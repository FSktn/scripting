"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Quiz = exports.OpenQuestion = exports.MultipleChoiceQuestion = exports.Question = exports.GameState = void 0;
// Game state voor de switch/case loop
const GameState = {
    INTRO: "INTRO",
    QUESTION: "QUESTION",
    END: "END"
};
exports.GameState = GameState;
// Base class voor vragen
class Question {
    constructor(type, question, time, answers) {
        this.type = type;
        this.question = question;
        this.time = time;
        this.answers = answers;
        if (time <= 0) {
            console.warn("Vraag '" + question + "' heeft ongeldige tijd, standaard 10 sec gebruikt");
            this.time = 10000;
        }
        if (!answers || answers.length == 0) {
            console.warn("Vraag '" + question + "' heeft geen antwoorden!");
        }
    }
    getQuestion() {
        return this.question;
    }
    getTime() {
        return this.time;
    }
    getType() {
        return this.type;
    }
    getAnswers() {
        return this.answers;
    }
    // Wordt overschreven in subclasses
    checkAnswer(userAnswer) {
        return false;
    }
    displayQuestion() {
        console.log("Vraag: " + this.question);
        console.log("Tijd: " + (this.time / 1000) + " seconden");
    }
}
exports.Question = Question;
// Meerkeuzevraag
class MultipleChoiceQuestion extends Question {
    constructor(question, time, answers, correctAnswer) {
        super("MULTIPLECHOICE", question, time, answers);
        this.correctAnswer = correctAnswer;
        if (correctAnswer < 0 || correctAnswer >= answers.length) {
            console.warn("Vraag '" + question + "' heeft ongeldig correct antwoord (index " + correctAnswer + ")");
        }
    }
    displayQuestion() {
        super.displayQuestion();
        console.log("Opties:");
        let labels = ["a", "b", "c", "d"];
        for (let i = 0; i < this.answers.length; i++) {
            let label = labels[i] || (i + 1);
            console.log("  " + label + ") " + this.answers[i]);
        }
    }
    checkAnswer(userAnswer) {
        let input = userAnswer.trim().toLowerCase();
        let labels = ["a", "b", "c", "d"];
        let letterIndex = labels.indexOf(input);
        if (letterIndex != -1) {
            return letterIndex == this.correctAnswer;
        }
        let numIndex = parseInt(input) - 1;
        if (!isNaN(numIndex) && numIndex >= 0 && numIndex < this.answers.length) {
            return numIndex == this.correctAnswer;
        }
        return false;
    }
}
exports.MultipleChoiceQuestion = MultipleChoiceQuestion;
// Open vraag
class OpenQuestion extends Question {
    constructor(question, time, answers) {
        super("OPEN", question, time, answers);
    }
    checkAnswer(userAnswer) {
        let input = userAnswer.trim().toLowerCase();
        for (let a of this.answers) {
            if (input == a.trim().toLowerCase()) {
                return true;
            }
        }
        return false;
    }
    displayQuestion() {
        super.displayQuestion();
        console.log("Typ je antwoord:");
    }
}
exports.OpenQuestion = OpenQuestion;
// Quiz class - houdt de state bij
class Quiz {
    constructor(data) {
        this.title = data.intro.title;
        this.introText = data.intro.text;
        this.questions = [];
        this.score = 0;
        this.total = 0;
        this.currentIndex = 0;
        this.state = GameState.INTRO;
        this.loadQuestions(data.questions);
    }
    loadQuestions(data) {
        for (let q of data) {
            if (q.type.toUpperCase() == "MULTIPLECHOICE") {
                if (q.correctAnswer === undefined) {
                    console.warn("Meerkeuzevraag '" + q.question + "' mist correctAnswer, overgeslagen");
                    continue;
                }
                this.questions.push(new MultipleChoiceQuestion(q.question, q.time, q.answers, q.correctAnswer));
            }
            else if (q.type.toUpperCase() == "OPEN") {
                this.questions.push(new OpenQuestion(q.question, q.time, q.answers));
            }
            else {
                console.warn("Onbekend vraagtype '" + q.type + "' bij vraag '" + q.question + "', overgeslagen");
            }
        }
        this.total = this.questions.length;
    }
    reset() {
        this.score = 0;
        this.currentIndex = 0;
        this.state = GameState.INTRO;
    }
    getTitle() { return this.title; }
    getIntroText() { return this.introText; }
    getTotalQuestions() { return this.total; }
    getGamestate() { return this.state; }
    setGamestate(s) { this.state = s; }
    getScore() { return this.score; }
    getCurrentQuestionIndex() { return this.currentIndex; }
    timeoutCurrentQuestion() { this.timeout(); }
    getCurrentQuestion() {
        if (this.currentIndex < this.questions.length) {
            return this.questions[this.currentIndex];
        }
        return null;
    }
    submitAnswer(answer) {
        let q = this.getCurrentQuestion();
        if (!q)
            return false;
        let correct = q.checkAnswer(answer);
        if (correct)
            this.score++;
        this.currentIndex++;
        if (this.currentIndex >= this.questions.length) {
            this.state = GameState.END;
        }
        return correct;
    }
    timeout() {
        this.currentIndex++;
        if (this.currentIndex >= this.questions.length) {
            this.state = GameState.END;
        }
    }
}
exports.Quiz = Quiz;
