// Базовый класс для всех элементов сети
class NetworkElement {
    constructor(name, type) {
        this.name = name;
        this.type = type;
    }
}

// Класс электростанции
class PowerPlant extends NetworkElement {
    constructor(name, power) {
        super(name, 'powerPlant');
        this.power = Math.min(Math.max(power, 1), 100); // 1-100 МВт
    }
    
    getProduction(isDay) {
        return this.power; // Всегда производит одинаково
    }
    
    getInfo() {
        return `Потужність: ${this.power} МВт`;
    }
}

// Класс солнечных панелей
class SolarPanel extends NetworkElement {
    constructor(name, power) {
        super(name, 'solarPanel');
        this.power = Math.min(Math.max(power, 1), 5); // 1-5 МВт
    }
    
    getProduction(isDay) {
        return isDay ? this.power : 0; // Ночью не производит
    }
    
    getInfo() {
        return `Макс. потужність: ${this.power} МВт (тільки вдень)`;
    }
}

// Класс жилого дома
class ResidentialBuilding extends NetworkElement {
    constructor(name, apartments) {
        super(name, 'residentialBuilding');
        this.apartments = Math.min(Math.max(apartments, 1), 400); // 1-400 квартир
    }
    
    getConsumption(isDay) {
        const consumptionPerApartment = isDay ? 4 : 1; // кВт
        return (this.apartments * consumptionPerApartment) / 1000; // Переводим в МВт
    }
    
    getInfo() {
        return `Квартир: ${this.apartments}, Споживання: ${this.getConsumption(true).toFixed(2)} МВт (день), ${this.getConsumption(false).toFixed(2)} МВт (ніч)`;
    }
}

// Класс линии электропередачи
class PowerLine extends NetworkElement {
    constructor(name, capacity, pricePerMW) {
        super(name, 'powerLine');
        this.capacity = capacity; // МВт
        this.pricePerMW = pricePerMW; // Цена за МВт
    }
    
    getInfo() {
        return `Потужність: ${this.capacity} МВт, Ціна: ${this.pricePerMW} за МВт`;
    }
}

// Основной класс для управления электрической сетью
class PowerNetwork {
    constructor() {
        this.elements = [];
    }
    
    addElement(element) {
        this.elements.push(element);
    }
    
    calculateEnergyBalance(isDay) {
        let totalProduction = 0;
        let totalConsumption = 0;
        let powerLines = [];
        
        // Считаем производство и потребление
        this.elements.forEach(element => {
            switch(element.type) {
                case "powerPlant":
                case "solarPanel":
                    totalProduction += element.getProduction(isDay);
                    break;
                case "residentialBuilding":
                    totalConsumption += element.getConsumption(isDay);
                    break;
                case "powerLine":
                    powerLines.push(element);
                    break;
            }
        });
        
        const balance = totalProduction - totalConsumption;
        
        return {
            totalProduction: totalProduction,
            totalConsumption: totalConsumption,
            balance: balance,
            powerLines: powerLines
        };
    }
    
    calculateCostAndProfit(isDay) {
        const balanceInfo = this.calculateEnergyBalance(isDay);
        const balance = balanceInfo.balance;
        const powerLines = balanceInfo.powerLines;
        
        if (balance === 0) {
            return {
                energyNeeded: 0,
                energySurplus: 0,
                cost: 0,
                profit: 0,
                message: "Енергії достатньо, нічого купувати/продавати не потрібно",
                totalProduction: balanceInfo.totalProduction,
                totalConsumption: balanceInfo.totalConsumption,
                balance: balance
            };
        }
        
        if (balance > 0) {
            // Избыток энергии - можем продать
            const energyToSell = Math.min(balance, this.getTotalLineCapacity());
            const maxProfit = this.calculateMaxProfit(energyToSell, powerLines);
            
            return {
                energyNeeded: 0,
                energySurplus: energyToSell,
                cost: 0,
                profit: maxProfit,
                message: `Можна продати ${energyToSell.toFixed(2)} МВт, прибуток: ${maxProfit.toFixed(2)}`,
                totalProduction: balanceInfo.totalProduction,
                totalConsumption: balanceInfo.totalConsumption,
                balance: balance
            };
        } else {
            // Недостаток энергии - нужно купить
            const energyNeeded = Math.abs(balance);
            const maxCapacity = this.getTotalLineCapacity();
            const energyToBuy = Math.min(energyNeeded, maxCapacity);
            const minCost = this.calculateMinCost(energyToBuy, powerLines);
            
            return {
                energyNeeded: energyToBuy,
                energySurplus: 0,
                cost: minCost,
                profit: 0,
                message: `Потрібно купити ${energyToBuy.toFixed(2)} МВт, вартість: ${minCost.toFixed(2)}`,
                totalProduction: balanceInfo.totalProduction,
                totalConsumption: balanceInfo.totalConsumption,
                balance: balance
            };
        }
    }
    
    getTotalLineCapacity() {
        return this.elements
            .filter(el => el.type === "powerLine")
            .reduce((total, line) => total + line.capacity, 0);
    }
    
    calculateMaxProfit(energyToSell, powerLines) {
        // Сортируем линии по цене (дорогие сначала)
        const sortedLines = [...powerLines].sort((a, b) => b.pricePerMW - a.pricePerMW);
        let remainingEnergy = energyToSell;
        let totalProfit = 0;
        
        for (let line of sortedLines) {
            if (remainingEnergy <= 0) break;
            
            const energyForThisLine = Math.min(remainingEnergy, line.capacity);
            totalProfit += energyForThisLine * line.pricePerMW;
            remainingEnergy -= energyForThisLine;
        }
        
        return totalProfit;
    }
    
    calculateMinCost(energyToBuy, powerLines) {
        // Сортируем линии по цене (дешевые сначала)
        const sortedLines = [...powerLines].sort((a, b) => a.pricePerMW - b.pricePerMW);
        let remainingEnergy = energyToBuy;
        let totalCost = 0;
        
        for (let line of sortedLines) {
            if (remainingEnergy <= 0) break;
            
            const energyFromThisLine = Math.min(remainingEnergy, line.capacity);
            totalCost += energyFromThisLine * line.pricePerMW;
            remainingEnergy -= energyFromThisLine;
        }
        
        return totalCost;
    }
    
    generateReport() {
        const dayResult = this.calculateCostAndProfit(true);
        const nightResult = this.calculateCostAndProfit(false);
        
        return {
            day: dayResult,
            night: nightResult
        };
    }
}

// Создание примера сети
function createExampleNetwork() {
    const network = new PowerNetwork();
    
    // Добавляем электростанции
    network.addElement(new PowerPlant("ТЕС-1", 80));
    network.addElement(new PowerPlant("ТЕС-2", 60));
    
    // Добавляем солнечные панели
    network.addElement(new SolarPanel("Сонячна ферма", 4));
    network.addElement(new SolarPanel("Дахові панелі", 2));
    
    // Добавляем жилые дома
    network.addElement(new ResidentialBuilding("ЖК Північний", 200));
    network.addElement(new ResidentialBuilding("ЖК Центральний", 350));
    network.addElement(new ResidentialBuilding("ЖК Західний", 150));
    
    // Добавляем линии электропередачи
    network.addElement(new PowerLine("Лінія в регіон А", 50, 120));
    network.addElement(new PowerLine("Лінія в регіон Б", 30, 150));
    network.addElement(new PowerLine("Лінія в регіон В", 40, 100));
    
    return network;
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    const network = createExampleNetwork();
    const elementsList = document.getElementById('elementsList');
    const reportDiv = document.getElementById('report');
    const generateReportBtn = document.getElementById('generateReport');
    const addElementBtn = document.getElementById('addElement');

    // Отображение элементов сети
    function displayElements() {
        elementsList.innerHTML = '';
        network.elements.forEach(element => {
            const elementCard = document.createElement('div');
            elementCard.className = 'element-card';
            elementCard.innerHTML = `
                <h3>${element.name}</h3>
                <p><strong>Тип:</strong> ${getTypeName(element.type)}</p>
                <p>${element.getInfo()}</p>
            `;
            elementsList.appendChild(elementCard);
        });
    }

    function getTypeName(type) {
        const typeNames = {
            'powerPlant': 'Електростанція',
            'solarPanel': 'Сонячні панелі',
            'residentialBuilding': 'Житловий будинок',
            'powerLine': 'Лінія електропередачі'
        };
        return typeNames[type] || type;
    }

    // Генерация отчета
    function generateReport() {
        const report = network.generateReport();
        
        reportDiv.innerHTML = `
            <div class="day-report">
                <h3>📅 Денний звіт</h3>
                <div class="report-item">Виробництво: ${report.day.totalProduction.toFixed(2)} МВт</div>
                <div class="report-item">Споживання: ${report.day.totalConsumption.toFixed(2)} МВт</div>
                <div class="report-item">Баланс: <span class="${report.day.balance >= 0 ? 'positive' : 'negative'}">${report.day.balance.toFixed(2)} МВт</span></div>
                <div class="report-item">${report.day.message}</div>
            </div>
            <div class="night-report">
                <h3>🌙 Нічний звіт</h3>
                <div class="report-item">Виробництво: ${report.night.totalProduction.toFixed(2)} МВт</div>
                <div class="report-item">Споживання: ${report.night.totalConsumption.toFixed(2)} МВт</div>
                <div class="report-item">Баланс: <span class="${report.night.balance >= 0 ? 'positive' : 'negative'}">${report.night.balance.toFixed(2)} МВт</span></div>
                <div class="report-item">${report.night.message}</div>
            </div>
        `;
    }

    // Добавление нового элемента
    function addNewElement() {
        const type = prompt("Введіть тип елемента (powerPlant, solarPanel, residentialBuilding, powerLine):");
        if (!type) return;

        const name = prompt("Введіть назву елемента:");
        if (!name) return;

        try {
            let newElement;
            
            switch(type) {
                case 'powerPlant':
                    const power = parseFloat(prompt("Потужність (1-100 МВт):"));
                    newElement = new PowerPlant(name, power);
                    break;
                case 'solarPanel':
                    const solarPower = parseFloat(prompt("Максимальна потужність (1-5 МВт):"));
                    newElement = new SolarPanel(name, solarPower);
                    break;
                case 'residentialBuilding':
                    const apartments = parseInt(prompt("Кількість квартир (1-400):"));
                    newElement = new ResidentialBuilding(name, apartments);
                    break;
                case 'powerLine':
                    const capacity = parseFloat(prompt("Потужність лінії (МВт):"));
                    const price = parseFloat(prompt("Ціна за МВт:"));
                    newElement = new PowerLine(name, capacity, price);
                    break;
                default:
                    alert("Невірний тип елемента!");
                    return;
            }
            
            network.addElement(newElement);
            displayElements();
            generateReport();
            alert("Елемент успішно додано!");
            
        } catch (error) {
            alert("Помилка при додаванні елемента: " + error.message);
        }
    }

    // Назначаем обработчики событий
    generateReportBtn.addEventListener('click', generateReport);
    addElementBtn.addEventListener('click', addNewElement);

    // Инициализация
    displayElements();
    generateReport();
});