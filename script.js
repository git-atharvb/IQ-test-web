import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-analytics.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDhgX9WcAEQ_kgGiFFpxWVaDSDPo7-gDIQ",
  authDomain: "iq-test-web-ff0cd.firebaseapp.com",
  projectId: "iq-test-web-ff0cd",
  storageBucket: "iq-test-web-ff0cd.firebasestorage.app",
  messagingSenderId: "814260349055",
  appId: "1:814260349055:web:de102a540551aa7950b74a",
  measurementId: "G-5N03TMBFRD"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// --- 1. Audio & Haptic Engine ---
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

const SoundEngine = {
    init: function() {
        if (!audioCtx) audioCtx = new AudioContext();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    },
    playTone: function(freq, type, duration, vol=0.1) {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    },
    pop: function() { this.playTone(400, 'sine', 0.1, 0.15); },
    chime: function() { 
        this.playTone(800, 'triangle', 0.3, 0.1); 
        setTimeout(() => this.playTone(1200, 'triangle', 0.4, 0.1), 100);
    },
    buzz: function() { this.playTone(150, 'sawtooth', 0.3, 0.2); },
    victory: function() {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => { // C Major Arpeggio
            setTimeout(() => this.playTone(freq, 'sine', 0.4, 0.15), i * 150);
        });
    },
    vibrate: function(pattern) {
        if (navigator.vibrate) navigator.vibrate(pattern);
    }
};

// --- 2. Localization Dictionary ---
const uiTranslations = {
    en: {
        welcomeBack: "Welcome Back", loginToContinue: "Log in to continue your IQ journey",
        loginBtn: "Log In", or: "OR", continueGoogle: "Continue with Google",
        noAccount: "Don't have an account?", signUpLink: "Sign up", acceptBtn: "Accept & Continue",
        endTest: "End Test", logout: "Logout", yourHighScore: "Your High Score:",
        chooseChallenge: "Choose your challenge level and the number of questions.",
        difficulty: "Difficulty Level:", beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced",
        category: "Category:", allCategories: "All Categories", numQuestions: "Number of Questions:",
        gameMode: "Game Mode:", modeStandard: "Standard (20s / question)", modeZen: "Zen (No timer)", modeSprint: "Sprint (5 min, unlimited)",
        startTest: "Start Test", testComplete: "Test Complete!",
        simulatedScore: "Your Simulated IQ Score", restartTest: "Restart Test",
        wait: "Please wait...", createAccount: "Create Account", signupText: "Sign up to start tracking your IQ scores",
        alreadyAccount: "Already have an account?", loginLink: "Log in",
        adaptive: "Adaptive"
    },
    es: {
        welcomeBack: "Bienvenido", loginToContinue: "Inicia sesión para continuar",
        loginBtn: "Iniciar sesión", or: "O", continueGoogle: "Continuar con Google",
        noAccount: "¿No tienes cuenta?", signUpLink: "Regístrate", acceptBtn: "Aceptar y continuar",
        endTest: "Terminar prueba", logout: "Cerrar sesión", yourHighScore: "Tu puntuación más alta:",
        chooseChallenge: "Elige tu nivel de desafío y el número de preguntas.",
        difficulty: "Nivel de dificultad:", beginner: "Principiante", intermediate: "Intermedio", advanced: "Avanzado",
        category: "Categoría:", allCategories: "Todas las categorías", numQuestions: "Número de preguntas:",
        gameMode: "Modo de juego:", modeStandard: "Estándar", modeZen: "Modo Zen", modeSprint: "Sprint (5 min)",
        startTest: "Empezar prueba", testComplete: "¡Prueba completada!",
        simulatedScore: "Tu coeficiente intelectual simulado", restartTest: "Reiniciar prueba",
        wait: "Por favor espera...", createAccount: "Crear cuenta", signupText: "Regístrate para rastrear tus puntajes",
        alreadyAccount: "¿Ya tienes cuenta?", loginLink: "Inicia sesión",
        adaptive: "Adaptativo"
    },
    fr: {
        welcomeBack: "Bon retour", loginToContinue: "Connectez-vous pour continuer",
        loginBtn: "Connexion", or: "OU", continueGoogle: "Continuer avec Google",
        noAccount: "Pas de compte ?", signUpLink: "S'inscrire", acceptBtn: "Accepter et continuer",
        endTest: "Terminer le test", logout: "Déconnexion", yourHighScore: "Votre meilleur score :",
        chooseChallenge: "Choisissez votre niveau et le nombre de questions.",
        difficulty: "Niveau de difficulté :", beginner: "Débutant", intermediate: "Intermédiaire", advanced: "Avancé",
        category: "Catégorie :", allCategories: "Toutes les catégories", numQuestions: "Nombre de questions :",
        gameMode: "Mode de jeu :", modeStandard: "Standard", modeZen: "Zen", modeSprint: "Sprint (5 min)",
        startTest: "Commencer le test", testComplete: "Test terminé !",
        simulatedScore: "Votre QI simulé", restartTest: "Recommencer",
        wait: "Veuillez patienter...", createAccount: "Créer un compte", signupText: "Inscrivez-vous pour suivre vos scores",
        alreadyAccount: "Déjà un compte ?", loginLink: "Connexion",
        adaptive: "Adaptatif"
    },
    hi: {
        welcomeBack: "वापसी पर स्वागत है", loginToContinue: "जारी रखने के लिए लॉगिन करें",
        loginBtn: "लॉग इन करें", or: "या", continueGoogle: "Google के साथ जारी रखें",
        noAccount: "खाता नहीं है?", signUpLink: "साइन अप करें", acceptBtn: "स्वीकार करें",
        endTest: "टेस्ट समाप्त करें", logout: "लॉग आउट", yourHighScore: "आपका उच्चतम स्कोर:",
        chooseChallenge: "अपना चुनौती स्तर और प्रश्नों की संख्या चुनें।",
        difficulty: "कठिनाई स्तर:", beginner: "शुरुआती", intermediate: "माध्यमिक", advanced: "उन्नत",
        category: "श्रेणी:", allCategories: "सभी श्रेणियाँ", numQuestions: "प्रश्नों की संख्या:",
        gameMode: "गेम मोड:", modeStandard: "मानक", modeZen: "ज़ेन", modeSprint: "स्प्रिंट (5 मिनट)",
        startTest: "टेस्ट शुरू करें", testComplete: "टेस्ट पूरा हुआ!",
        simulatedScore: "आपका अनुमानित IQ", restartTest: "फिर से शुरू करें",
        wait: "कृपया प्रतीक्षा करें...", createAccount: "खाता बनाएं", signupText: "स्कोर ट्रैक करने के लिए साइन अप करें",
        alreadyAccount: "क्या आपके पास पहले से खाता है?", loginLink: "लॉग इन करें",
        adaptive: "अनुकूली"
    }
};

// --- 3. Data Structure ---
const baseQuestionBank = {
  en: {
    beginner: {
        math: [
            { q: "What is 12 x 12?", o: ["144", "124", "164", "132"], a: "144" },
            { q: "What is the next prime number after 7?", o: ["9", "11", "13", "10"], a: "11" },
            { q: "What is 5 + 7?", o: ["10", "11", "12", "13"], a: "12" },
            { q: "If you have 10 apples and give away 3, how many are left?", o: ["5", "6", "7", "8"], a: "7" },
            { q: "What is 3 x 4?", o: ["9", "10", "11", "12"], a: "12" },
            { q: "How many sides does a square have?", o: ["3", "4", "5", "6"], a: "4" },
            { q: "What is 20 divided by 4?", o: ["4", "5", "6", "10"], a: "5" },
            { q: "Which number is bigger: 50 or 15?", o: ["50", "15", "They are equal"], a: "50" },
            { q: "What is 100 - 25?", o: ["65", "70", "75", "80"], a: "75" },
            { q: "What is 15 - 8?", o: ["5", "6", "7", "8"], a: "7" },
            { q: "How many minutes are in an hour?", o: ["30", "45", "60", "90"], a: "60" },
            { q: "What is 4 x 5?", o: ["15", "20", "25", "30"], a: "20" },
        ],
        logic: [
            { q: "Which word does not belong: Apple, Banana, Carrot, Mango?", o: ["Apple", "Banana", "Carrot", "Mango"], a: "Carrot" },
            { q: "What comes next: 2, 4, 8, 16, ...?", o: ["24", "32", "64", "18"], a: "32" },
            { q: "Find the next letter: A, C, E, G, __", o: ["H", "I", "J", "K"], a: "I" },
            { q: "If all cats have tails, and Fluffy is a cat, does Fluffy have a tail?", o: ["Yes", "No", "Maybe"], a: "Yes" },
            { q: "Which shape is different: Square, Circle, Triangle?", o: ["Square", "Circle", "Triangle"], a: "Circle" },
            { q: "What comes after Monday?", o: ["Tuesday", "Sunday", "Wednesday", "Friday"], a: "Tuesday" },
            { q: "Which one is a fruit: Potato, Onion, Strawberry, Cabbage?", o: ["Potato", "Onion", "Strawberry", "Cabbage"], a: "Strawberry" },
            { q: "If today is Tuesday, what is the day after tomorrow?", o: ["Wednesday", "Thursday", "Friday", "Monday"], a: "Thursday" },
            { q: "Which is the odd one out?", o: ["Car", "Bus", "Train", "Apple"], a: "Apple" },
            { q: "If you pass the person in second place in a race, what place are you in?", o: ["First", "Second", "Third", "Last"], a: "Second" },
        ],
        general: [
            { q: "What is the capital of France?", o: ["London", "Berlin", "Paris", "Madrid"], a: "Paris" },
            { q: "How many continents are there?", o: ["5", "6", "7", "8"], a: "7" },
            { q: "What color is a stop sign?", o: ["Green", "Yellow", "Red", "Blue"], a: "Red" },
            { q: "How many days are in a week?", o: ["5", "6", "7", "8"], a: "7" },
            { q: "What is the opposite of 'hot'?", o: ["Warm", "Cold", "Icy", "Spicy"], a: "Cold" },
            { q: "What sound does a dog make?", o: ["Meow", "Moo", "Woof", "Oink"], a: "Woof" },
            { q: "What do you use to write on a blackboard?", o: ["Pen", "Chalk", "Marker", "Crayon"], a: "Chalk" },
            { q: "What animal is known as man's best friend?", o: ["Cat", "Bird", "Dog", "Horse"], a: "Dog" },
            { q: "How many months are in a year?", o: ["10", "11", "12", "13"], a: "12" },
            { q: "In which direction does the sun rise?", o: ["North", "South", "East", "West"], a: "East" },
        ],
        science: [
            { q: "What gas do plants absorb from the atmosphere?", o: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], a: "Carbon Dioxide" },
            { q: "What is H2O commonly known as?", o: ["Salt", "Water", "Sugar", "Air"], a: "Water" },
            { q: "What do bees make?", o: ["Syrup", "Honey", "Nectar", "Pollen"], a: "Honey" },
            { q: "Which planet is known as the Red Planet?", o: ["Venus", "Mars", "Jupiter", "Saturn"], a: "Mars" },
            { q: "Does ice float or sink in water?", o: ["Float", "Sink", "Depends on temperature"], a: "Float" },
            { q: "What is the color of the sky on a clear day?", o: ["Green", "Black", "Blue", "Orange"], a: "Blue" },
            { q: "How many legs does a spider have?", o: ["4", "6", "8", "10"], a: "8" },
            { q: "What is the closest star to Earth?", o: ["Sirius", "Alpha Centauri", "The Sun", "Betelgeuse"], a: "The Sun" },
            { q: "How many planets are in our solar system?", o: ["7", "8", "9", "10"], a: "8" },
            { q: "What do caterpillars turn into?", o: ["Bees", "Butterflies", "Moths", "Spiders"], a: "Butterflies" },
        ],
        history: [
            { q: "Who was the first President of the United States?", o: ["Abraham Lincoln", "Thomas Jefferson", "George Washington", "John Adams"], a: "George Washington" },
            { q: "In which year did the Titanic sink?", o: ["1905", "1912", "1918", "1923"], a: "1912" },
            { q: "Who is credited with inventing the light bulb?", o: ["Nikola Tesla", "Benjamin Franklin", "Thomas Edison", "Alexander Graham Bell"], a: "Thomas Edison" },
            { q: "The Great Pyramids are in which country?", o: ["Mexico", "Sudan", "Egypt", "Greece"], a: "Egypt" },
            { q: "The Great Wall is a famous landmark in which country?", o: ["Japan", "India", "China", "Korea"], a: "China" },
            { q: "Who was the famous queen of ancient Egypt known for her beauty?", o: ["Nefertiti", "Hatshepsut", "Cleopatra", "Arsinoe"], a: "Cleopatra" },
            { q: "What ancient civilization built the city of Machu Picchu?", o: ["The Maya", "The Aztec", "The Inca", "The Olmec"], a: "The Inca" },
            { q: "Who was the 16th US President?", o: ["George Washington", "Thomas Jefferson", "Abraham Lincoln", "Theodore Roosevelt"], a: "Abraham Lincoln" },
            { q: "What was the name of the ship the Pilgrims sailed on in 1620?", o: ["Santa Maria", "Pinta", "Mayflower", "Discovery"], a: "Mayflower" },
            { q: "Who built the pyramids?", o: ["The Romans", "The Greeks", "The Egyptians", "The Mayans"], a: "The Egyptians" },
        ]
    },
    intermediate: {
        math: [
            { q: "What is the square root of 169?", o: ["12", "13", "14", "15"], a: "13" },
            { q: "If a train travels 120km in 2 hours, what is its speed?", o: ["50 km/h", "60 km/h", "100 km/h", "240 km/h"], a: "60 km/h" },
            { q: "Solve for x: 2x + 5 = 15", o: ["x=3", "x=5", "x=7.5", "x=10"], a: "x=5" },
            { q: "What is 15% of 200?", o: ["15", "20", "30", "40"], a: "30" },
            { q: "A rectangle has a length of 8 and a width of 5. What is its area?", o: ["13", "26", "32", "40"], a: "40" },
            { q: "What is the value of Pi (π) to two decimal places?", o: ["3.12", "3.14", "3.16", "3.18"], a: "3.14" },
            { q: "If a car travels at 60 mph, how far does it go in 30 minutes?", o: ["15 miles", "30 miles", "60 miles", "90 miles"], a: "30 miles" },
            { q: "What is the sum of the angles in a triangle?", o: ["90°", "180°", "270°", "360°"], a: "180°" },
            { q: "What is the next number in the Fibonacci sequence: 0, 1, 1, 2, 3, 5, 8, __?", o: ["11", "12", "13", "21"], a: "13" },
            { q: "What is 7 factorial (7!)?", o: ["49", "720", "5040", "4900"], a: "5040" },
            { q: "What is 2^5 (2 to the power of 5)?", o: ["10", "16", "32", "64"], a: "32" },
            { q: "Solve for y: 3y - 6 = 9", o: ["y=3", "y=4", "y=5", "y=6"], a: "y=5" },
            { q: "What is the perimeter of a square with side length 6?", o: ["12", "18", "24", "36"], a: "24" },
        ],
        logic: [
            { q: "A bat and ball cost $1.10. The bat costs $1.00 more than the ball. How much is the ball?", o: ["$0.10", "$0.05", "$1.00", "$0.50"], a: "$0.05" },
            { q: "Which number is the odd one out: 9, 25, 49, 60?", o: ["9", "25", "49", "60"], a: "60" },
            { q: "Book is to Reading as Fork is to ___?", o: ["Cutting", "Eating", "Holding", "Cooking"], a: "Eating" },
            { q: "Which number completes the series: 3, 9, 27, 81, __?", o: ["162", "243", "324", "108"], a: "243" },
            { q: "Mary's father has five daughters: Nana, Nene, Nini, Nono. What is the fifth daughter's name?", o: ["Nuna", "Nunu", "Mary", "Cannot be known"], a: "Mary" },
            { q: "If you rearrange the letters 'CIFAIPC', you get the name of a(n):", o: ["City", "Animal", "Ocean", "Country"], a: "Ocean" },
            { q: "A farmer has 17 sheep. All but 9 die. How many are left?", o: ["17", "9", "8", "0"], a: "9" },
            { q: "What has an eye, but cannot see?", o: ["A potato", "A needle", "A storm", "A person"], a: "A needle" },
            { q: "What has keys, but opens no locks?", o: ["A chest", "A map", "A piano", "A secret"], a: "A piano" },
            { q: "A man is looking at a portrait. Someone asks whose portrait he is looking at. He replies, 'Brothers and sisters I have none, but that man's father is my father's son.' Who is in the portrait?", o: ["Himself", "His son", "His father", "His grandfather"], a: "His son" },
            { q: "Look at this series: 36, 34, 30, 28, 24, ... What number should come next?", o: ["20", "22", "23", "26"], a: "22" },
            { q: "A word I know, six letters it contains, remove one letter and 12 remains. What is it?", o: ["Dozens", "Twelve", "Scores", "Number"], a: "Dozens" },
            { q: "Which word means the same as 'Enormous'?", o: ["Tiny", "Average", "Huge", "Heavy"], a: "Huge" },
        ],
        geography: [
            { q: "What is the longest river in the world?", o: ["Amazon", "Nile", "Yangtze", "Mississippi"], a: "Nile" },
            { q: "Which desert is the largest in the world?", o: ["Gobi", "Sahara", "Arabian", "Antarctic Polar"], a: "Antarctic Polar" },
            { q: "What is the capital of Japan?", o: ["Kyoto", "Osaka", "Tokyo", "Hiroshima"], a: "Tokyo" },
            { q: "Which is the largest ocean on Earth?", o: ["Atlantic", "Indian", "Arctic", "Pacific"], a: "Pacific" },
            { q: "Mount Everest is located in which mountain range?", o: ["The Andes", "The Rockies", "The Alps", "The Himalayas"], a: "The Himalayas" },
            { q: "What is the currency of the United Kingdom?", o: ["Euro", "Dollar", "Pound Sterling", "Yen"], a: "Pound Sterling" },
            { q: "Which country is known as the Land of the Rising Sun?", o: ["China", "Korea", "Japan", "Thailand"], a: "Japan" },
            { q: "The Amazon rainforest is primarily located in which continent?", o: ["Africa", "Asia", "South America", "Australia"], a: "South America" },
            { q: "What is the capital of Canada?", o: ["Toronto", "Vancouver", "Montreal", "Ottawa"], a: "Ottawa" },
            { q: "What is the capital of Australia?", o: ["Sydney", "Melbourne", "Canberra", "Perth"], a: "Canberra" },
            { q: "Which country has the most pyramids in the world?", o: ["Egypt", "Mexico", "Peru", "Sudan"], a: "Sudan" },
            { q: "What is the smallest country in the world?", o: ["Monaco", "Nauru", "Vatican City", "Tuvalu"], a: "Vatican City" },
            { q: "Which continent is the Sahara Desert located on?", o: ["Asia", "Africa", "South America", "Australia"], a: "Africa" },
            { q: "What is the longest mountain range above water?", o: ["The Himalayas", "The Rockies", "The Alps", "The Andes"], a: "The Andes" },
        ],
        arts: [
            { q: "Who painted the Mona Lisa?", o: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Claude Monet"], a: "Leonardo da Vinci" },
            { q: "Which composer was deaf for the last part of his life?", o: ["Bach", "Mozart", "Beethoven", "Chopin"], a: "Beethoven" },
            { q: "'The Starry Night' was painted by which artist?", o: ["Monet", "Picasso", "van Gogh", "Dali"], a: "van Gogh" },
            { q: "In what city is the famous opera house La Scala located?", o: ["Rome", "Paris", "Vienna", "Milan"], a: "Milan" },
            { q: "Who wrote the play 'Romeo and Juliet'?", o: ["Charles Dickens", "William Shakespeare", "George Orwell", "Jane Austen"], a: "William Shakespeare" },
            { q: "What type of musical instrument is a cello?", o: ["Woodwind", "Brass", "Percussion", "String"], a: "String" },
            { q: "The statue of David was sculpted by which Renaissance artist?", o: ["Donatello", "Raphael", "Leonardo da Vinci", "Michelangelo"], a: "Michelangelo" },
            { q: "Who painted the ceiling of the Sistine Chapel?", o: ["Raphael", "Leonardo da Vinci", "Sandro Botticelli", "Michelangelo"], a: "Michelangelo" },
            { q: "'The Thinker' is a famous bronze sculpture by which artist?", o: ["Donatello", "Auguste Rodin", "Constantin Brâncuși", "Henry Moore"], a: "Auguste Rodin" },
            { q: "Which artist is known for cutting off his own ear?", o: ["Pablo Picasso", "Claude Monet", "Vincent van Gogh", "Salvador Dali"], a: "Vincent van Gogh" },
            { q: "What does 'fortissimo' mean in music?", o: ["Very soft", "Very fast", "Very slow", "Very loud"], a: "Very loud" },
            { q: "Which of these is a primary color?", o: ["Green", "Orange", "Purple", "Blue"], a: "Blue" },
        ]
    },
    advanced: {
        science: [
            { q: "What is the powerhouse of the cell?", o: ["Nucleus", "Ribosome", "Mitochondrion", "Cell Membrane"], a: "Mitochondrion" },
            { q: "What is the speed of light in a vacuum?", o: ["300,000 km/s", "150,000 km/s", "500,000 km/s", "1,000,000 km/s"], a: "300,000 km/s" },
            { q: "What is the chemical symbol for Gold?", o: ["Ag", "Au", "Pb", "Fe"], a: "Au" },
            { q: "What is the term for a solid turning directly into a gas?", o: ["Evaporation", "Condensation", "Sublimation", "Deposition"], a: "Sublimation" },
            { q: "What is the unit of electrical resistance?", o: ["Volt", "Ampere", "Watt", "Ohm"], a: "Ohm" },
            { q: "Which law of thermodynamics states that entropy always increases?", o: ["First Law", "Second Law", "Third Law", "Zeroth Law"], a: "Second Law" },
            { q: "What is the most abundant element in the Earth's crust?", o: ["Iron", "Silicon", "Aluminum", "Oxygen"], a: "Oxygen" },
            { q: "What is the name of the galaxy that contains our Solar System?", o: ["Andromeda", "Triangulum", "Whirlpool", "Milky Way"], a: "Milky Way" },
            { q: "What does DNA stand for?", o: ["Deoxyribonucleic Acid", "Deoxyribonuclear Acid", "Dironucleic Acid", "Diribonucleic Acid"], a: "Deoxyribonucleic Acid" },
            { q: "In physics, what is the opposite of matter?", o: ["Antimatter", "Dark Matter", "Energy", "Aether"], a: "Antimatter" },
            { q: "What type of star is the Sun?", o: ["Red Giant", "White Dwarf", "G-type main-sequence", "Neutron Star"], a: "G-type main-sequence" },
            { q: "Who proposed the theory of general relativity?", o: ["Isaac Newton", "Galileo Galilei", "Albert Einstein", "Stephen Hawking"], a: "Albert Einstein" },
            { q: "What is the Heisenberg Uncertainty Principle related to?", o: ["Classical Mechanics", "Thermodynamics", "Special Relativity", "Quantum Mechanics"], a: "Quantum Mechanics" },
            { q: "What is the process by which a cell engulfs a large particle?", o: ["Pinocytosis", "Exocytosis", "Phagocytosis", "Osmosis"], a: "Phagocytosis" },
            { q: "What is the hardest natural substance on Earth?", o: ["Graphite", "Quartz", "Diamond", "Graphene"], a: "Diamond" },
            { q: "What is the main structural component of plant cell walls?", o: ["Glucose", "Cellulose", "Keratin", "Starch"], a: "Cellulose" },
            { q: "Which elementary particle carries a positive charge?", o: ["Electron", "Neutron", "Proton", "Photon"], a: "Proton" },
        ],
        sociology: [
            { q: "Who is considered the 'father of sociology'?", o: ["Karl Marx", "Emile Durkheim", "Max Weber", "Auguste Comte"], a: "Auguste Comte" },
            { q: "What is 'anomie' according to Durkheim?", o: ["Social solidarity", "A state of normlessness", "Class conflict", "Collective consciousness"], a: "A state of normlessness" },
            { q: "What did Max Weber mean by the 'iron cage' of rationality?", o: ["Freedom through bureaucracy", "Trapped by rational systems", "The power of charisma", "Religious salvation"], a: "Trapped by rational systems" },
            { q: "What is the 'looking-glass self' theory by Charles Cooley?", o: ["Self-perception based on others' views", "Innate self-concept", "Economic self-interest", "Genetic personality"], a: "Self-perception based on others' views" },
            { q: "What is the difference between 'sex' and 'gender' in sociology?", o: ["They are the same", "Sex is biological, gender is social", "Sex is social, gender is biological", "They are unrelated concepts"], a: "Sex is biological, gender is social" },
            { q: "What is social stratification?", o: ["Social equality", "Random social structure", "Hierarchical arrangement of social groups", "Cultural assimilation"], a: "Hierarchical arrangement of social groups" },
            { q: "Define 'cultural relativism'.", o: ["Belief one's own culture is superior", "Judging a culture by its own standards", "A culture with no norms", "The mixing of cultures"], a: "Judging a culture by its own standards" },
            { q: "What is gentrification?", o: ["Urban decay", "Suburban sprawl", "Renovation of poor urban areas by affluent people", "Rural migration"], a: "Renovation of poor urban areas by affluent people" },
            { q: "What is the 'Thomas Theorem'?", o: ["If men define situations as real, they are real in their consequences", "Power corrupts absolutely", "Society is a stage", "The survival of the fittest"], a: "If men define situations as real, they are real in their consequences" },
            { q: "Who wrote 'The Sociological Imagination'?", o: ["Talcott Parsons", "Robert Merton", "C. Wright Mills", "Erving Goffman"], a: "C. Wright Mills" },
            { q: "What is 'cultural capital' as defined by Pierre Bourdieu?", o: ["Financial wealth", "The social assets of a person (education, intellect, style of speech, etc.)", "Political power", "Physical property"], a: "The social assets of a person (education, intellect, style of speech, etc.)" },
            { q: "What is the term for the blending of culturally distinct groups into a single group?", o: ["Segregation", "Pluralism", "Assimilation", "Multiculturalism"], a: "Assimilation" },
            { q: "Who coined the term 'McDonaldization' of society?", o: ["George Ritzer", "Erving Goffman", "Max Weber", "Karl Marx"], a: "George Ritzer" },
            { q: "What is 'ethnocentrism'?", o: ["Loving all cultures equally", "Judging other cultures by the standards of one's own", "The study of ancient ethnic groups", "Blending two cultures together"], a: "Judging other cultures by the standards of one's own" },
        ],
        logic: [
            { q: "There are 8 balls, one is slightly heavier. With a balance scale, what's the minimum weighings to find it?", o: ["1", "2", "3", "4"], a: "2" },
            { q: "If some A are B, and all B are C, can we conclude some A are C?", o: ["Yes", "No", "Only if all A are B"], a: "Yes" },
            { q: "You have two guards and two doors. One path is to freedom, one to death. One guard always lies, one always tells the truth. What single question do you ask a guard to find the door to freedom?", o: ["Which door is freedom?", "Are you the liar?", "Which door would the other guard say leads to freedom?", "Is the sky blue?"], a: "Which door would the other guard say leads to freedom?" },
            { q: "What is the next number in the sequence: 1, 11, 21, 1211, 111221, ...?", o: ["312211", "212231", "132211", "311221"], a: "312211" },
            { q: "What is a syllogism?", o: ["A form of deductive reasoning", "A type of logical fallacy", "A paradox", "An unsolved problem"], a: "A form of deductive reasoning" },
            { q: "What is Occam's Razor?", o: ["The most complex solution is best", "The simplest explanation is usually the right one", "A problem with no solution", "A philosophical tool for shaving"], a: "The simplest explanation is usually the right one" },
            { q: "What is a 'red herring' in an argument?", o: ["The main point", "A supporting fact", "A clue that is intentionally misleading", "The conclusion"], a: "A clue that is intentionally misleading" },
            { q: "What is the difference between deductive and inductive reasoning?", o: ["No difference", "Deductive is specific to general, Inductive is general to specific", "Deductive is general to specific, Inductive is specific to general", "Deductive is for math, Inductive is for science"], a: "Deductive is general to specific, Inductive is specific to general" },
            { q: "What is a paradox?", o: ["A simple truth", "A statement that contradicts itself", "A historical error", "A mathematical formula"], a: "A statement that contradicts itself" },
            { q: "If all Z are Y, and some X are Z, then which must be true?", o: ["All X are Y", "Some X are Y", "No X are Y", "All Y are Z"], a: "Some X are Y" },
            { q: "Look at this series: 8, 22, 8, 28, 8, ... What number should come next?", o: ["9", "32", "34", "36"], a: "34" },
            { q: "A man has 53 socks: 21 blue, 15 black, 17 red. In the dark, how many must he take out to guarantee a black pair?", o: ["17", "38", "40", "53"], a: "40" },
            { q: "Visual Reasoning: Which figure logically belongs in the empty spot of this sequence?", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Raven_Matrix.svg/400px-Raven_Matrix.svg.png", o: ["Top Left", "Top Right", "Bottom Left", "Bottom Right"], a: "Bottom Right" }
        ],
        philosophy: [
            { q: "Who wrote 'The Republic'?", o: ["Socrates", "Aristotle", "Plato", "Zeno"], a: "Plato" },
            { q: "What is the Socratic method?", o: ["A form of inquiry based on asking and answering questions", "A lecture-based teaching style", "A method of scientific experiment", "A type of meditation"], a: "A form of inquiry based on asking and answering questions" },
            { q: "What is Descartes' famous declaration 'Cogito, ergo sum'?", o: ["I think, therefore I am", "To be or not to be", "The unexamined life is not worth living", "God is dead"], a: "I think, therefore I am" },
            { q: "What is utilitarianism?", o: ["A theory that actions are right if they are useful for the majority", "A theory of individual rights", "A theory of divine command", "A theory of virtue"], a: "A theory that actions are right if they are useful for the majority" },
            { q: "What is existentialism?", o: ["A philosophy emphasizing individual freedom, responsibility, and subjectivity", "A belief that essence precedes existence", "A focus on universal truths", "A deterministic worldview"], a: "A philosophy emphasizing individual freedom, responsibility, and subjectivity" },
            { q: "Who is famous for the concept of the 'Übermensch' or 'Overman'?", o: ["Søren Kierkegaard", "Jean-Paul Sartre", "Friedrich Nietzsche", "Albert Camus"], a: "Friedrich Nietzsche" },
            { q: "What is Plato's Theory of Forms?", o: ["The physical world is the most real", "The non-physical Forms or Ideas represent the most accurate reality", "Reality is a social construct", "There is no objective reality"], a: "The non-physical Forms or Ideas represent the most accurate reality" },
            { q: "What is epistemology?", o: ["The study of ethics", "The study of beauty", "The study of knowledge", "The study of existence"], a: "The study of knowledge" },
            { q: "Plato's 'Allegory of the Cave' is meant to illustrate the difference between:", o: ["Good and evil", "Appearance and reality", "Democracy and tyranny", "Logic and emotion"], a: "Appearance and reality" },
            { q: "Who is the author of 'Critique of Pure Reason'?", o: ["Georg Hegel", "Immanuel Kant", "Arthur Schopenhauer", "Baruch Spinoza"], a: "Immanuel Kant" },
            { q: "What is 'tabula rasa'?", o: ["A blank slate or mind without built-in content", "A mathematical theorem", "The meaning of life", "A type of logical fallacy"], a: "A blank slate or mind without built-in content" },
            { q: "Who famously declared 'God is dead'?", o: ["Søren Kierkegaard", "Karl Marx", "Friedrich Nietzsche", "Sigmund Freud"], a: "Friedrich Nietzsche" },
            { q: "What is the main focus of Stoicism?", o: ["Maximizing pleasure", "Personal ethics and self-control", "Questioning reality", "Political power"], a: "Personal ethics and self-control" },
        ],
        economics: [
            { q: "Who is considered the father of modern economics?", o: ["Karl Marx", "John Maynard Keynes", "Adam Smith", "Milton Friedman"], a: "Adam Smith" },
            { q: "What is the law of supply and demand?", o: ["Price increases when supply exceeds demand", "Price decreases when demand exceeds supply", "Price is set by the government", "Price balances where supply equals demand"], a: "Price balances where supply equals demand" },
            { q: "What is the difference between microeconomics and macroeconomics?", o: ["Micro is individual behavior, Macro is the whole economy", "Micro is the whole economy, Macro is individual behavior", "They are the same", "Micro is national, Macro is international"], a: "Micro is individual behavior, Macro is the whole economy" },
            { q: "What does GDP stand for?", o: ["Gross Domestic Product", "General Development Plan", "Global Dollar Parity", "Government Debt Percentage"], a: "Gross Domestic Product" },
            { q: "What is inflation?", o: ["A decrease in the general price level", "A stable price level", "An increase in the general price level", "The value of a currency"], a: "An increase in the general price level" },
            { q: "What is opportunity cost?", o: ["The monetary price of a good", "The cost of labor and materials", "The value of the next-best alternative forgone", "The total cost of production"], a: "The value of the next-best alternative forgone" },
            { q: "What is a monopoly?", o: ["A market with many sellers", "A market with a single seller", "A market controlled by the government", "A free market"], a: "A market with a single seller" },
            { q: "What is the function of a central bank?", o: ["To print money and control interest rates", "To provide loans to individuals", "To regulate the stock market", "To collect taxes"], a: "To print money and control interest rates" },
            { q: "What is 'stagflation'?", o: ["Low inflation and low unemployment", "High inflation and high unemployment", "High inflation and low unemployment", "Low inflation and high unemployment"], a: "High inflation and high unemployment" },
            { q: "The Gini coefficient is a measure of what?", o: ["Economic growth", "International trade balance", "Income inequality", "National debt"], a: "Income inequality" },
            { q: "What is 'fiat money'?", o: ["Money backed by gold", "Currency with no intrinsic value established by government regulation", "Money used only by banks", "Digital cryptocurrency"], a: "Currency with no intrinsic value established by government regulation" },
            { q: "What does the Laffer curve illustrate?", o: ["The relationship between inflation and unemployment", "The relationship between tax rates and tax revenue", "The demand for luxury goods", "The cost of living index"], a: "The relationship between tax rates and tax revenue" },
            { q: "What is an 'Oligopoly'?", o: ["A market with one seller", "A market with infinite sellers", "A market structure where a few firms hold the majority of market share", "A market completely run by the government"], a: "A market structure where a few firms hold the majority of market share" },
        ]
    }
  },
  es: {
      beginner: { math: [ { q: "¿Cuánto es 12 x 12?", o: ["144", "124", "164", "132"], a: "144" }, { q: "¿Cuánto es 5 + 7?", o: ["10", "11", "12", "13"], a: "12" } ] }
  },
  fr: {
      beginner: { math: [ { q: "Combien font 12 x 12 ?", o: ["144", "124", "164", "132"], a: "144" }, { q: "Combien font 5 + 7 ?", o: ["10", "11", "12", "13"], a: "12" } ] }
  },
  hi: {
      beginner: { math: [ { q: "12 x 12 कितना होता है?", o: ["144", "124", "164", "132"], a: "144" }, { q: "5 + 7 कितना होता है?", o: ["10", "11", "12", "13"], a: "12" } ] }
  }
};

// Fallback generator so we don't crash if a translation category is empty
const questionBank = new Proxy(baseQuestionBank, {
    get: function(target, lang) {
        return target[lang] || target['en']; // Always fallback to English if language is missing
    }
});

// 4. State Variables
let currentLang = 'en';
let currentIndex = 0;
let currentTestQuestions = [];
let answerLog = []; // To store { question, correct: true/false }
let questionTimerInterval = null; // To hold the timer's interval ID

// Sprint & Adaptive Mechanics Variables
let gameMode = 'standard';
let globalTimeLeft = 300; // 5 minutes
let globalTimerInterval = null;
let isAdaptive = false;
let adaptiveStreak = 0;
let currentDifficulty = 'beginner';
let weightedScore = 0;
let maxPossibleScore = 0;
let questionPools = { beginner: [], intermediate: [], advanced: [] };
let targetQuestionCount = 10;

// Constants
const TIME_PER_QUESTION = 20; // Seconds
const SPRINT_TIME = 300; // 5 minutes
const HIGH_SCORE_KEY = 'iqQuizHighScore';
const THEME_KEY = 'iqQuizTheme';

// 3. DOM Elements
const questionTextElement = document.getElementById("question-text");
const questionImageElement = document.getElementById("question-image");
const optionsContainer = document.getElementById("options-container");
const progressText = document.getElementById("progress-text");
const progressFill = document.getElementById("progress-fill");
const quizHeaderInfo = document.getElementById("quiz-header-info");
const configArea = document.getElementById("config-area");
const startBtn = document.getElementById("start-btn");
const quizArea = document.getElementById("quiz-area");
const resultArea = document.getElementById("result-area");
const scoreText = document.getElementById("score-text");
const restartBtn = document.getElementById("restart-btn");
const terminateBtn = document.getElementById("terminate-btn");
const iqScoreValue = document.getElementById("iq-score-value");
const resultsGraphContainer = document.getElementById("results-graph-container");
const timerText = document.getElementById("timer-text");
const timerContainer = document.getElementById("timer-container");
const highScoreDisplay = document.getElementById("high-score-display");
const questionCountSelect = document.getElementById('question-count');
const categorySelection = document.getElementById('category-selection');
const gameModeSelect = document.getElementById('game-mode');
const themeToggle = document.getElementById('theme-toggle');
const languageSelect = document.getElementById('language-select');
const authContainer = document.getElementById('auth-container');
const tncContainer = document.getElementById('tnc-container');
const tncCheckbox = document.getElementById('tnc-checkbox');
const tncAcceptBtn = document.getElementById('tnc-accept-btn');
const tncDeclineBtn = document.getElementById('tnc-decline-btn');
const mainAppContainer = document.getElementById('main-app-container');
const authForm = document.getElementById('auth-form');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authConfirmPassword = document.getElementById('auth-confirm-password');
const confirmPasswordGroup = document.getElementById('confirm-password-group');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const forgotPasswordContainer = document.getElementById('forgot-password-container');
const forgotPasswordLink = document.getElementById('forgot-password-link');
const userInfoDisplay = document.getElementById('user-info-display');
const authSwitchLink = document.getElementById('auth-switch-link');
const authSwitchText = document.getElementById('auth-switch-text');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const googleLoginBtn = document.getElementById('google-login-btn');
const authMessage = document.getElementById('auth-message');
const logoutBtn = document.getElementById('logout-btn');
const body = document.body;

// 5. Core Functions
function generateAndStartQuiz() {
    SoundEngine.init();
    
    const level = document.querySelector('input[name="level"]:checked').value;
    const selectedCategory = categorySelection.value;
    gameMode = gameModeSelect.value;
    targetQuestionCount = gameMode === 'sprint' ? Infinity : parseInt(questionCountSelect.value);

    // Reset Adaptive pools & mechanics
    questionPools = { beginner: [], intermediate: [], advanced: [] };
    isAdaptive = level === 'adaptive';
    adaptiveStreak = 0;
    currentDifficulty = isAdaptive ? 'intermediate' : level; // Start adaptive in the middle
    
    // Populate the drawing pools
    if (isAdaptive) {
        ['beginner', 'intermediate', 'advanced'].forEach(diff => fillPool(diff, selectedCategory));
    } else {
        fillPool(level, selectedCategory);
    }

    weightedScore = 0;
    maxPossibleScore = 0;
    currentIndex = 0;
    currentTestQuestions = [];
    answerLog = [];

    // Hide config screen, show quiz elements
    configArea.classList.add("hidden");
    quizArea.classList.remove("hidden");
    quizHeaderInfo.classList.remove("hidden");
    terminateBtn.classList.remove("hidden");

    clearInterval(globalTimerInterval);
    if (gameMode === 'sprint') {
        timerContainer.classList.remove('hidden');
        startSprintTimer();
    } else if (gameMode === 'zen') {
        timerContainer.classList.add('hidden');
    } else {
        timerContainer.classList.remove('hidden');
    }
    
    loadQuestion();
}

function fillPool(diff, cat) {
    let levelQs = questionBank[currentLang][diff] || questionBank['en'][diff];
    let available = [];
    if (cat === 'all') {
        for (const c in levelQs) available.push(...levelQs[c]);
    } else if (levelQs[cat]) {
        available.push(...levelQs[cat]);
    }
    // Map them with a difficulty property for weighted scoring
    questionPools[diff] = available.map(q => ({ ...q, difficulty: diff })).sort(() => 0.5 - Math.random());
}

function getNextQuestion() {
    let pool = questionPools[currentDifficulty];
    if (pool.length === 0) {
        // If empty, downgrade or upgrade
        if (questionPools['intermediate'].length > 0) currentDifficulty = 'intermediate';
        else if (questionPools['advanced'].length > 0) currentDifficulty = 'advanced';
        else if (questionPools['beginner'].length > 0) currentDifficulty = 'beginner';
        else return null; // Complete exhaustion
        pool = questionPools[currentDifficulty];
    }
    return pool.pop(); // Take last since it's already shuffled
}

function getWeight(diff) {
    if (diff === 'advanced') return 3;
    if (diff === 'intermediate') return 2;
    return 1;
}

function formatTime(seconds) {
    if (gameMode !== 'sprint') return seconds;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function startSprintTimer() {
    globalTimeLeft = SPRINT_TIME;
    timerText.textContent = formatTime(globalTimeLeft);
    timerText.style.color = 'var(--text-secondary)';
    timerContainer.classList.remove('timer-low');

    globalTimerInterval = setInterval(() => {
        globalTimeLeft--;
        timerText.textContent = formatTime(globalTimeLeft);
        
        if (globalTimeLeft <= 15) {
            timerText.style.color = 'var(--error-color)';
            timerContainer.classList.add('timer-low');
        }
        if (globalTimeLeft <= 0) {
            clearInterval(globalTimerInterval);
            showResults();
        }
    }, 1000);
}

function startTimer() {
    let timeLeft = TIME_PER_QUESTION;
    timerText.textContent = formatTime(timeLeft);
    timerText.style.color = 'var(--text-secondary)'; // Reset color
    timerContainer.classList.remove('timer-low'); // Reset pulse animation

    questionTimerInterval = setInterval(() => {
        timeLeft--;
        timerText.textContent = formatTime(timeLeft);

        if (timeLeft <= 5) {
            timerText.style.color = 'var(--error-color)'; // Red color for urgency
            timerContainer.classList.add('timer-low');
        }

        if (timeLeft <= 0) {
            clearInterval(questionTimerInterval);
            handleTimeout();
        }
    }, 1000);
}

function handleTimeout() {
    // Treat timeout as an incorrect answer without selecting anything
    handleAnswer(null, null);
}

function loadQuestion() {
    if (currentIndex >= targetQuestionCount && gameMode !== 'sprint') {
        showResults();
        return;
    }

    const nextQuestion = getNextQuestion();
    if (!nextQuestion) {
        showResults(); // Pool exhausted
        return;
    }
    
    currentTestQuestions[currentIndex] = nextQuestion;

    // Clear previous timer and start a new one
    clearInterval(questionTimerInterval);
    if (gameMode === 'standard') {
        startTimer();
    }

    const currentQuestion = currentTestQuestions[currentIndex];
    
    // Update text elements
    questionTextElement.textContent = currentQuestion.q;
    
    if (currentQuestion.img) {
        questionImageElement.src = currentQuestion.img;
        questionImageElement.classList.remove('hidden');
    } else {
        questionImageElement.classList.add('hidden');
    }
    
    progressText.textContent = gameMode === 'sprint' ? `Points: ${weightedScore}` : `Question ${currentIndex + 1} of ${targetQuestionCount}`;
    
    // Update the visual progress bar width
    const progressPercentage = gameMode === 'sprint' ? ((SPRINT_TIME - globalTimeLeft) / SPRINT_TIME) * 100 : (currentIndex / targetQuestionCount) * 100;
    progressFill.style.width = `${progressPercentage}%`;
    
    // Clear out old options from the previous question
    optionsContainer.innerHTML = "";
    optionsContainer.classList.remove("options-disabled"); // Re-enable clicks

    // Generate new buttons for the current question
    currentQuestion.o.forEach(option => {
        const button = document.createElement("button");
        button.textContent = option;
        button.classList.add("option-btn");
        
        // Store the value as a dataset attribute for easier validation later
        button.dataset.value = option;
        
        // When clicked, check the answer
        button.addEventListener("click", () => {
            SoundEngine.pop();
            SoundEngine.vibrate(30);
            handleAnswer(option, button);
        });
        
        optionsContainer.appendChild(button);
    });
}

function handleAnswer(selectedOption, selectedButton) {
    // Stop the timer as soon as an answer is given or time runs out
    clearInterval(questionTimerInterval);

    const currentQuestion = currentTestQuestions[currentIndex];
    
    // Disable further clicking until the next question loads
    optionsContainer.classList.add("options-disabled");
    
    // Find the button that contains the correct answer
    const allButtons = optionsContainer.querySelectorAll(".option-btn");
    let correctButton = null;
    allButtons.forEach(btn => {
        if (btn.dataset.value === currentQuestion.a) {
            correctButton = btn;
        }
    });

    // Check answer (if an option was selected) and log result for the graph
    const isCorrect = selectedOption === currentQuestion.a;
    answerLog.push({ question: currentQuestion.q, correct: isCorrect });

    const qWeight = getWeight(currentQuestion.difficulty);
    maxPossibleScore += qWeight;

    if (isCorrect) {
        weightedScore += qWeight;
        
        if (isAdaptive) {
            adaptiveStreak++;
            if (adaptiveStreak >= 2) {
                if (currentDifficulty === 'beginner') currentDifficulty = 'intermediate';
                else if (currentDifficulty === 'intermediate') currentDifficulty = 'advanced';
                adaptiveStreak = 0;
            }
        }
        
        if (selectedButton) {
            selectedButton.classList.add("correct");
            mainAppContainer.classList.add("screen-flash-correct");
            SoundEngine.chime();
            SoundEngine.vibrate([50, 50, 50]);
        }
    } else {
        if (isAdaptive) {
            if (currentDifficulty === 'advanced') currentDifficulty = 'intermediate';
            else if (currentDifficulty === 'intermediate') currentDifficulty = 'beginner';
            adaptiveStreak = 0;
        }
        
        if (selectedButton) {
            selectedButton.classList.add("incorrect");
            mainAppContainer.classList.add("screen-shake-incorrect");
            SoundEngine.buzz();
            SoundEngine.vibrate(200);
        }
        // Always show the correct answer, even on timeout
        if (correctButton) correctButton.classList.add("correct");
    }

    currentIndex++;

    // Wait 1.5 seconds before moving on so the user sees the visual feedback
    setTimeout(() => {
        mainAppContainer.classList.remove("screen-flash-correct", "screen-shake-incorrect");
        
        // In sprint mode, if global timer died during the 1.5s delay, we shouldn't load another
        if (gameMode === 'sprint' && globalTimeLeft <= 0) return;
        
        loadQuestion();
    }, 1500);
}

function calculateAndDisplayIQ(achieved, possible) {
    if (possible === 0) {
        iqScoreValue.textContent = "N/A";
        return 0;
    }
    const percentage = (achieved / possible);
    // This is a simplified, non-clinical mapping of percentage to an IQ-like scale (70-150)
    const simulatedIQ = Math.round(70 + (percentage * 80));
    iqScoreValue.textContent = simulatedIQ;
    return simulatedIQ;
}

function updateHighScore(newScore) {
    const currentHighScore = parseInt(localStorage.getItem(HIGH_SCORE_KEY)) || 0;
    if (newScore > currentHighScore) {
        localStorage.setItem(HIGH_SCORE_KEY, newScore);
        displayHighScore();
    }
}

function fireConfetti() {
    const colors = ['#8b5cf6', '#06b6d4', '#10b981', '#ef4444', '#f59e0b'];
    for(let i=0; i<80; i++) {
        let conf = document.createElement('div');
        conf.classList.add('confetti-piece');
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.animation = `confettiFall ${Math.random() * 3 + 2}s linear forwards`;
        conf.style.animationDelay = `${Math.random() * 1.5}s`;
        document.body.appendChild(conf);
        setTimeout(() => conf.remove(), 5000);
    }
}

function renderResultsGraph() {
    resultsGraphContainer.innerHTML = ""; // Clear previous graph
    answerLog.forEach(log => {
        const bar = document.createElement("div");
        bar.classList.add("result-bar");
        bar.classList.add(log.correct ? "correct" : "incorrect");
        bar.title = `Q: ${log.question}\nAnswer: ${log.correct ? 'Correct' : 'Incorrect'}`;
        resultsGraphContainer.appendChild(bar);
    });
}

function showResults() {
    // Swap visibility of main areas
    clearInterval(questionTimerInterval); // Ensure timer is stopped
    clearInterval(globalTimerInterval);
    quizArea.classList.add("hidden");
    quizHeaderInfo.classList.add("hidden");
    terminateBtn.classList.add("hidden");
    resultArea.classList.remove("hidden");
    
    // Calculate and show simulated IQ
    const finalIQ = calculateAndDisplayIQ(weightedScore, maxPossibleScore);
    updateHighScore(finalIQ);

    SoundEngine.victory();
    if(weightedScore > 0) fireConfetti();

    // Display final score
    const percentage = maxPossibleScore > 0 ? Math.round((weightedScore / maxPossibleScore) * 100) : 0;
    
    let feedbackText = "";
    if (percentage === 100) feedbackText = "Perfect! You're a logical genius!";
    else if (percentage >= 75) feedbackText = "Great job! You have very strong cognitive skills.";
    else if (percentage >= 50) feedbackText = "Good effort, but there's room for improvement.";
    else feedbackText = "Keep practicing! Logic puzzles take time and repetition.";

    scoreText.innerHTML = `You earned <strong>${weightedScore}</strong> points out of a possible ${maxPossibleScore} (${percentage}%).<br><br>${feedbackText}<br><small>*This is a simulated score for entertainment purposes.</small>`;
    
    // Render the visual graph of answers
    renderResultsGraph();
}

function applyTheme(theme) {
    if (theme === 'light') {
        body.classList.add('light-mode');
        themeToggle.checked = true;
    } else {
        body.classList.remove('light-mode');
        themeToggle.checked = false;
    }
}

function toggleTheme() {
    const newTheme = body.classList.contains('light-mode') ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, newTheme);
    applyTheme(newTheme);
}

function loadInitialTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY);
    // Check system preference as a fallback, otherwise default to dark
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const defaultTheme = systemPrefersDark ? 'dark' : 'light';
    applyTheme(savedTheme || defaultTheme);
}

function populateCategories() {
    const allCategories = new Set();
    // Get all unique categories from all difficulty levels
    Object.values(questionBank['en']).forEach(level => { // Use EN as base source of truth for categories
        Object.keys(level).forEach(category => {
            allCategories.add(category);
        });
    });

    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        // Capitalize first letter for display
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categorySelection.appendChild(option);
    });
}

function displayHighScore() {
    const highScore = localStorage.getItem(HIGH_SCORE_KEY) || '0';
    highScoreDisplay.textContent = highScore;
}

function restartQuiz() {
    // This function now acts as a general reset to the config screen
    if (questionTimerInterval) clearInterval(questionTimerInterval);
    if (globalTimerInterval) clearInterval(globalTimerInterval);

    // Reset state variables
    currentIndex = 0;
    weightedScore = 0;
    maxPossibleScore = 0;
    currentTestQuestions = [];
    answerLog = [];
    
    // Swap visibility back to the config screen
    resultArea.classList.add("hidden");
    quizArea.classList.add("hidden");
    quizHeaderInfo.classList.add("hidden");
    terminateBtn.classList.add("hidden");
    configArea.classList.remove("hidden");
    progressFill.style.width = "0%";

    // Ensure high score is up-to-date on the home screen
    displayHighScore();
}

function updateLanguage(lang) {
    currentLang = lang;
    const dict = uiTranslations[lang];
    
    // Update all elements with data-i18n attributes
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if(dict[key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = dict[key];
            } else {
                el.textContent = dict[key];
            }
        }
    });
    populateCategories(); // Refresh categories
}

// --- Authentication Functions ---
onAuthStateChanged(auth, (user) => {
    if (user) {
        authContainer.classList.add('hidden');
        userInfoDisplay.textContent = user.email || user.displayName || "User";
        userInfoDisplay.style.display = "inline-block";
        
        // Check if user has previously accepted T&C on this device
        const termsAccepted = localStorage.getItem('termsAccepted_' + user.uid);
        if (termsAccepted === 'true') {
            tncContainer.classList.add('hidden');
            mainAppContainer.classList.remove('hidden');
        } else {
            // Show T&C screen, hide main app
            mainAppContainer.classList.add('hidden');
            tncContainer.classList.remove('hidden');
            
            // Reset checkbox and button state
            tncCheckbox.checked = false;
            tncAcceptBtn.disabled = true;
        }
    } else {
        // User is signed out, show login window, hide main app
        authContainer.classList.remove('hidden');
        mainAppContainer.classList.add('hidden');
        tncContainer.classList.add('hidden');
        userInfoDisplay.textContent = "";
        userInfoDisplay.style.display = "none";
        
        // Clear credentials and messages upon logout
        authEmail.value = '';
        authPassword.value = '';
        authPassword.type = 'password';
        authConfirmPassword.value = '';
        authConfirmPassword.type = 'password';
        authMessage.textContent = '';
        
        document.querySelectorAll('.password-toggle svg').forEach(svg => {
            svg.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
        });
        restartQuiz(); // Reset quiz state in case they log out mid-quiz
    }
});

// --- T&C Functions ---
tncCheckbox.addEventListener('change', (e) => {
    tncAcceptBtn.disabled = !e.target.checked;
});

tncAcceptBtn.addEventListener('click', () => {
    if (auth.currentUser && tncCheckbox.checked) {
        localStorage.setItem('termsAccepted_' + auth.currentUser.uid, 'true');
        tncContainer.classList.add('hidden');
        mainAppContainer.classList.remove('hidden');
    }
});

tncDeclineBtn.addEventListener('click', () => {
    signOut(auth).then(() => {
        setTimeout(() => {
            authMessage.textContent = "You must accept the Terms & Conditions to use IQ Master.";
            authMessage.style.color = "var(--error-color)";
        }, 50);
    });
});

let isLoginMode = true;

authSwitchLink.addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    authMessage.textContent = "";
    const dict = uiTranslations[currentLang];
    
    if (isLoginMode) {
        authTitle.textContent = dict.welcomeBack;
        authSubtitle.textContent = dict.loginToContinue;
        confirmPasswordGroup.classList.add('hidden');
        forgotPasswordContainer.classList.remove('hidden');
        authSubmitBtn.textContent = dict.loginBtn;
        authSwitchText.textContent = dict.noAccount;
        authSwitchLink.textContent = dict.signUpLink;
        authConfirmPassword.removeAttribute('required');
    } else {
        authTitle.textContent = dict.createAccount;
        authSubtitle.textContent = dict.signupText;
        confirmPasswordGroup.classList.remove('hidden');
        forgotPasswordContainer.classList.add('hidden');
        authSubmitBtn.textContent = dict.alreadyAccount;
        authSwitchText.textContent = dict.alreadyAccount;
        authSwitchLink.textContent = dict.loginLink;
        authConfirmPassword.setAttribute('required', 'true');
    }
});

authForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Prevents page reload
    
    const email = authEmail.value;
    const password = authPassword.value;
    const dict = uiTranslations[currentLang];
    SoundEngine.init(); // Initialize audio context on first meaningful user interaction

    authSubmitBtn.disabled = true;
    authSubmitBtn.innerHTML = `<span class="spinner"></span> ${dict.wait}`;
    authMessage.style.color = "var(--error-color)"; // Reset color to error for typical messages

    if (isLoginMode) {
        signInWithEmailAndPassword(auth, email, password)
            .then(() => { 
                authMessage.textContent = ""; 
                authSubmitBtn.disabled = false;
                authSubmitBtn.innerHTML = dict.loginBtn;
            })
            .catch((error) => { 
                authMessage.textContent = error.message.replace('Firebase: ', ''); 
                authSubmitBtn.disabled = false;
                authSubmitBtn.innerHTML = dict.loginBtn;
            });
    } else {
        if (password !== authConfirmPassword.value) {
            authMessage.textContent = "Passwords do not match.";
            authSubmitBtn.disabled = false;
            authSubmitBtn.textContent = dict.signUpLink;
            return;
        }
        createUserWithEmailAndPassword(auth, email, password)
            .then(() => { 
                authMessage.textContent = "Registration successful!";
                authMessage.style.color = "var(--success-color)";
                authSubmitBtn.disabled = false;
                authSubmitBtn.innerHTML = dict.signUpLink;
            })
            .catch((error) => { 
                authMessage.textContent = error.message.replace('Firebase: ', ''); 
                authSubmitBtn.disabled = false;
                authSubmitBtn.innerHTML = dict.signUpLink;
            });
    }
});

// Forgot Password Functionality
forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    const email = authEmail.value.trim();
    
    if (!email) {
        authMessage.textContent = "Please enter your email address first to reset your password.";
        authMessage.style.color = "var(--error-color)";
        return;
    }

    sendPasswordResetEmail(auth, email)
        .then(() => {
            authMessage.textContent = "Password reset email sent! Check your inbox.";
            authMessage.style.color = "var(--success-color)";
        })
        .catch((error) => {
            authMessage.textContent = error.message.replace('Firebase: ', '');
            authMessage.style.color = "var(--error-color)";
        });
});

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();

googleLoginBtn.addEventListener('click', () => {
    SoundEngine.init();
    const originalContent = googleLoginBtn.innerHTML;
    const dict = uiTranslations[currentLang];
    googleLoginBtn.disabled = true;
    googleLoginBtn.innerHTML = `<span class="spinner"></span> ${dict.wait}`;

    signInWithPopup(auth, googleProvider)
        .then(() => { 
            authMessage.textContent = ""; 
            googleLoginBtn.disabled = false;
            googleLoginBtn.innerHTML = originalContent;
        })
        .catch((error) => { 
            authMessage.textContent = error.message.replace('Firebase: ', ''); 
            googleLoginBtn.disabled = false;
            googleLoginBtn.innerHTML = originalContent;
        });
});

logoutBtn.addEventListener('click', () => {
    signOut(auth).then(() => {
        setTimeout(() => {
            authMessage.textContent = "Thank you for using IQ Master! You have been successfully logged out.";
            authMessage.style.color = "var(--success-color)";
        }, 50); // Set slight delay so it displays after the input clearer runs
    }).catch((error) => {
        console.error("Logout Error:", error);
    });
});

// 5. Event Listeners and Initialization
startBtn.addEventListener("click", generateAndStartQuiz);
restartBtn.addEventListener("click", restartQuiz);
themeToggle.addEventListener('change', toggleTheme);
gameModeSelect.addEventListener('change', (e) => {
    questionCountSelect.disabled = e.target.value === 'sprint';
});
languageSelect.addEventListener('change', (e) => {
    updateLanguage(e.target.value);
});
terminateBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to end the test? Your progress will be lost.")) {
        restartQuiz();
    }
});

// Initial setup on page load
loadInitialTheme();
displayHighScore();
populateCategories();
updateLanguage('en'); // Set initial language

// Password Visibility Toggle
const passwordToggles = document.querySelectorAll('.password-toggle');
passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
        const input = toggle.parentElement.querySelector('input');
        const svg = toggle.querySelector('svg');
        if (input.type === 'password') {
            input.type = 'text';
            svg.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
        } else {
            input.type = 'password';
            svg.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
        }
    });
});
