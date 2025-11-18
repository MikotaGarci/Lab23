// Объект с данными о днях недели
const weekDays = {
    ua: {
        1: "Понеділок",
        2: "Вівторок", 
        3: "Середа",
        4: "Четвер",
        5: "П'ятниця",
        6: "Субота",
        7: "Неділя"
    },
    en: {
        1: "Monday",
        2: "Tuesday",
        3: "Wednesday", 
        4: "Thursday",
        5: "Friday",
        6: "Saturday",
        7: "Sunday"
    }
};

class LanguageSelector {
    constructor(weekDaysData) {
        this.weekDays = weekDaysData;
    }

    getLanguage() {
        let language;
        
        do {
            language = prompt("Виберіть мову “ua” або “en”?");
            
            if (language === null) {
                return null; // Пользователь нажал отмену
            }
            
            language = language.toLowerCase();
            
            if (language !== "ua" && language !== "en") {
                alert("Неправильний ввід! Будь ласка, виберіть 'ua' або 'en'.");
            }
        } while (language !== "ua" && language !== "en");
        
        return language;
    }

    getDayNumber(language) {
        let dayNumber;
        const question = language === "ua" 
            ? "Введіть номер дня тижня від 1 до 7?" 
            : "Enter the day number of the week (from 1 to 7)?";
        
        do {
            const input = prompt(question);
            
            if (input === null) {
                return null; // Пользователь нажал отмену
            }
            
            dayNumber = parseInt(input);
            
            if (isNaN(dayNumber) || dayNumber < 1 || dayNumber > 7) {
                const errorMsg = language === "ua" 
                    ? "Неправильний ввід! Будь ласка, введіть число від 1 до 7." 
                    : "Invalid input! Please enter a number from 1 to 7.";
                alert(errorMsg);
            }
        } while (isNaN(dayNumber) || dayNumber < 1 || dayNumber > 7);
        
        return dayNumber;
    }

    getDayName(language, dayNumber) {
        return this.weekDays[language][dayNumber];
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    const startBtn = document.getElementById('startBtn');
    const resultDiv = document.getElementById('result');
    const selector = new LanguageSelector(weekDays);

    startBtn.addEventListener('click', function() {
        const language = selector.getLanguage();
        
        if (language === null) {
            resultDiv.textContent = "Вибір скасовано";
            return;
        }

        const dayNumber = selector.getDayNumber(language);
        
        if (dayNumber === null) {
            resultDiv.textContent = "Введення скасовано";
            return;
        }

        const dayName = selector.getDayName(language, dayNumber);
        resultDiv.textContent = `Результат: ${dayName}`;
    });
});