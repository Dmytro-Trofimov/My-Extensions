// Стандартні значення
const defaultLists = {
  companyBlackList: [
    "lensa",
    "jobgether", 
    "oracle",
    "epam",
    "epam systems",
    "Plexus Tech",
    "Veeva Systems",
    "samsara"
  ],
  countryBlackList: [
    "india",
    "ukraine", 
    "belarus",
    "united states",
    "vietnam",
    "pakistan",
    "Africa"
  ],
  vacancyNameBlackList: [
    "FullStack",
    "Full Stack", 
    "JavaScript",
    "React"
  ]
};

// Ініціалізація storage при першому запуску
function initializeStorage() {
  chrome.storage.sync.get(['blacklists', 'initialized'], function(result) {
    if (!result.initialized) {
      // Перший запуск - зберігаємо дефолтні значення
      chrome.storage.sync.set({
        blacklists: defaultLists,
        initialized: true
      }, function() {
        console.log("✅ Дефолтні налаштування збережено");
        loadSettings();
      });
    } else {
      loadSettings();
    }
  });
}

// Завантажити збережені налаштування
function loadSettings() {
  chrome.storage.sync.get(['blacklists'], function(result) {
    const lists = result.blacklists || defaultLists;
    
    // Показуємо поточні списки
    document.getElementById('companyBlacklist').value = lists.companyBlackList.join('\n');
    document.getElementById('countryBlacklist').value = lists.countryBlackList.join('\n');
    document.getElementById('vacancyBlacklist').value = lists.vacancyNameBlackList.join('\n');
    
    // Показуємо статистику
    updateStats(lists);
  });
}

// Оновити статистику
function updateStats(lists) {
  const stats = `
    Компаній: ${lists.companyBlackList.length}
    Країн: ${lists.countryBlackList.length} 
    Посад: ${lists.vacancyNameBlackList.length}
  `;
  document.getElementById('stats').textContent = stats;
}

// Зберегти налаштування
function saveSettings() {
  const companyBlackList = document.getElementById('companyBlacklist').value
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0);

  const countryBlackList = document.getElementById('countryBlacklist').value
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0);

  const vacancyNameBlackList = document.getElementById('vacancyBlacklist').value
    .split('\n')
    .map(item => item.trim())
    .filter(item => item.length > 0);

  const blacklists = {
    companyBlackList,
    countryBlackList,
    vacancyNameBlackList
  };

  chrome.storage.sync.set({ blacklists }, function() {
    if (chrome.runtime.lastError) {
      showStatus('Помилка збереження: ' + chrome.runtime.lastError.message, 'error');
    } else {
      showStatus('Налаштування збережено!', 'success');
      updateStats(blacklists);
      
      // Оновити списки в активних вкладках
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'updateBlacklists',
            blacklists: blacklists
          }, function(response) {
            if (chrome.runtime.lastError) {
              console.log("ℹ️ Вкладка LinkedIn не активна");
            }
          });
        }
      });
    }
  });
}

// Скинути до стандартних значень
function resetToDefaults() {
  chrome.storage.sync.set({
    blacklists: defaultLists
  }, function() {
    document.getElementById('companyBlacklist').value = defaultLists.companyBlackList.join('\n');
    document.getElementById('countryBlacklist').value = defaultLists.countryBlackList.join('\n');
    document.getElementById('vacancyBlacklist').value = defaultLists.vacancyNameBlackList.join('\n');
    showStatus('Скинуто до стандартних значень!', 'success');
    updateStats(defaultLists);
    
    // Оновити списки в активних вкладках
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'updateBlacklists',
          blacklists: defaultLists
        });
      }
    });
  });
}

// Автозбереження при зміні тексту (опціонально)
function setupAutoSave() {
  const textareas = document.querySelectorAll('textarea');
  textareas.forEach(textarea => {
    textarea.addEventListener('blur', function() {
      // Автозбереження при втраті фокусу
      setTimeout(saveSettings, 100);
    });
  });
}

// Показати статус
function showStatus(message, type) {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = `status ${type}`;
  status.style.display = 'block';
  
  setTimeout(() => {
    status.style.display = 'none';
  }, 3000);
}

// Обробники подій
document.addEventListener('DOMContentLoaded', function() {
  initializeStorage();
  setupAutoSave();
});

document.getElementById('saveBtn').addEventListener('click', saveSettings);
document.getElementById('resetBtn').addEventListener('click', resetToDefaults);