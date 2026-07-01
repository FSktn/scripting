"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const classes_1 = require("./classes");
const prompt = require('prompt-sync')({ sigint: true });
function readQuizData(filePath) {
    let abs = path.resolve(filePath);
    if (!fs.existsSync(abs)) {
        throw new Error('Bestand niet gevonden: ' + abs);
    }
    let raw = fs.readFileSync(abs, 'utf-8');
    let data;
    try {
        data = JSON.parse(raw);
    }
    catch {
        throw new Error('Ongeldige JSON in ' + filePath);
    }
    if (!data.intro)
        throw new Error('intro ontbreekt');
    if (!data.intro.title)
        throw new Error('intro.title ontbreekt');
    if (!data.intro.text)
        throw new Error('intro.text ontbreekt');
    if (!data.questions || data.questions.length == 0)
        throw new Error('geen vragen gevonden');
    for (let i = 0; i < data.questions.length; i++) {
        let q = data.questions[i];
        if (!q.type)
            console.warn('Vraag ' + (i + 1) + ' heeft geen type');
        if (!q.question)
            console.warn('Vraag ' + (i + 1) + ' heeft geen tekst');
        if (!q.answers || q.answers.length == 0)
            console.warn('Vraag ' + (i + 1) + ' heeft geen antwoorden');
        if (q.time <= 0)
            console.warn('Vraag ' + (i + 1) + ' heeft ongeldige tijd');
    }
    return data;
}
function main() {
    let playing = true;
    let args = process.argv.slice(2);
    let quizFile = args.length > 0 ? args[0] : 'src/data/quiz1.json';
    console.log('Laden...');
    let data = readQuizData(quizFile);
    let quiz = new classes_1.Quiz(data);
    console.log('Quiz "' + quiz.getTitle() + '" geladen met ' + quiz.getTotalQuestions() + ' vragen.\n');
    while (playing) {
        switch (quiz.getGamestate()) {
            case classes_1.GameState.INTRO:
                toonIntro(quiz);
                break;
            case classes_1.GameState.QUESTION:
                toonVraag(quiz);
                break;
            case classes_1.GameState.END:
                playing = toonEind(quiz);
                break;
            default:
                playing = false;
                break;
        }
    }
    console.log('\nFijne dag nog!');
}
function toonIntro(quiz) {
    console.log('\n' + '='.repeat(50));
    console.log(quiz.getTitle());
    console.log('='.repeat(50));
    console.log('\n' + quiz.getIntroText() + '\n');
    console.log('Deze quiz heeft ' + quiz.getTotalQuestions() + ' vragen.');
    console.log('Let op de tijd per vraag!\n');
    prompt('Druk op ENTER om te starten...');
    quiz.setGamestate(classes_1.GameState.QUESTION);
}
function toonVraag(quiz) {
    let vraag = quiz.getCurrentQuestion();
    if (!vraag) {
        quiz.setGamestate(classes_1.GameState.END);
        return;
    }
    console.log('\nVraag ' + (quiz.getCurrentQuestionIndex() + 1) + ' van ' + quiz.getTotalQuestions());
    console.log('-'.repeat(40));
    vraag.displayQuestion();
    let tijdLimiet = vraag.getTime();
    let start = Date.now();
    let antwoord = prompt('\nJouw antwoord: ');
    let verstreken = Date.now() - start;
    if (verstreken > tijdLimiet) {
        console.log('Tijd voorbij! (' + (verstreken / 1000).toFixed(1) + 's)');
        quiz.timeoutCurrentQuestion();
        return;
    }
    if (quiz.submitAnswer(antwoord)) {
        console.log('JUIST!');
    }
    else {
        console.log('FOUT!');
    }
    console.log('Score: ' + quiz.getScore() + '/' + quiz.getCurrentQuestionIndex());
    prompt('\nDruk op ENTER voor de volgende vraag...');
}
function toonEind(quiz) {
    let perc = Math.round((quiz.getScore() / quiz.getTotalQuestions()) * 100);
    console.log('\n' + '='.repeat(50));
    console.log('EINDRESULTAAT');
    console.log('='.repeat(50));
    console.log('\nJe hebt ' + quiz.getScore() + ' van de ' + quiz.getTotalQuestions() + ' goed!');
    console.log('Dat is ' + perc + '%\n');
    if (perc == 100)
        console.log('Perfect!');
    else if (perc >= 80)
        console.log('Geweldig!');
    else if (perc >= 60)
        console.log('Goed bezig!');
    else if (perc >= 40)
        console.log('Oefening baart kunst!');
    else
        console.log('Volgende keer beter!');
    console.log('');
    let opnieuw = prompt('Opnieuw spelen? (ja/nee): ').trim().toLowerCase();
    if (opnieuw == 'ja' || opnieuw == 'j') {
        quiz.reset();
        return true;
    }
    return false;
}
main();
