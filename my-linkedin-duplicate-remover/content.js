(function() {
  console.log("🚀 LinkedIn Job Duplicate Hider запущено (Ctrl+Shift+D для активації)");

  let companyBlackList = new Set();
  let countryBlackList = new Set();
  let vacancyNameBlackList = new Set();

  // Завантажити налаштування з storage
  function loadSettings(callback) {
    chrome.storage.sync.get(['blacklists'], function(result) {
      if (result.blacklists) {
        companyBlackList = new Set(result.blacklists.companyBlackList.map(s => s.trim().toLowerCase()));
        countryBlackList = new Set(result.blacklists.countryBlackList.map(s => s.trim().toLowerCase()));
        vacancyNameBlackList = new Set(result.blacklists.vacancyNameBlackList.map(s => s.trim().toLowerCase()));
        console.log("✅ Налаштування завантажено:", {
          companies: companyBlackList.size,
          countries: countryBlackList.size,
          vacancies: vacancyNameBlackList.size
        });
      } else {
        // Якщо налаштувань немає - чекаємо трохи і пробуємо знову (може бути перший запуск)
        setTimeout(() => {
          chrome.storage.sync.get(['blacklists'], function(retryResult) {
            if (retryResult.blacklists) {
              companyBlackList = new Set(retryResult.blacklists.companyBlackList.map(s => s.trim().toLowerCase()));
              countryBlackList = new Set(retryResult.blacklists.countryBlackList.map(s => s.trim().toLowerCase()));
              vacancyNameBlackList = new Set(retryResult.blacklists.vacancyNameBlackList.map(s => s.trim().toLowerCase()));
              console.log("✅ Налаштування завантажено (при повторі):", {
                companies: companyBlackList.size,
                countries: countryBlackList.size,
                vacancies: vacancyNameBlackList.size
              });
            } else {
              console.log("ℹ️ Очікую налаштування...");
            }
            if (callback) callback();
          });
        }, 1000);
        return;
      }
      if (callback) callback();
    });
  }

  function normalize(text) {
    return (text || "").trim().toLowerCase().replace(/\s+/g, " ");
  }
  
  const jobMap = new Map();
  
  function hideDuplicateJobs() {
    if (companyBlackList.size === 0 && countryBlackList.size === 0 && vacancyNameBlackList.size === 0) {
      console.log("ℹ️ Списки порожні - очікую налаштування...");
      // Спробуємо завантажити налаштування ще раз
      loadSettings(() => {
        if (companyBlackList.size > 0 || countryBlackList.size > 0 || vacancyNameBlackList.size > 0) {
          console.log("✅ Налаштування завантажено, запускаю фільтрацію...");
          hideDuplicateJobs(); // Рекурсивно викликаємо знову
        }
      });
      return;
    }

    jobMap.clear();
    const jobCards = document.querySelectorAll("li .base-search-card__info");
    console.log(`🔍 Знайдено ${jobCards.length} вакансій`);

    let hiddenCount = 0;

    jobCards.forEach((info, index) => {
      try {
        const titleElem = info.querySelector(".base-search-card__title");
        const companyElem = info.querySelector(".base-search-card__subtitle a, .base-search-card__subtitle");
        const companyCountryElem = info.querySelector(".job-search-card__location");

        if (!titleElem || !companyElem) {
          return;
        }

        const title = normalize(titleElem.textContent);
        const company = normalize(companyElem.textContent);
        const country = normalize(companyCountryElem ? companyCountryElem.textContent : "").toLowerCase();
        const card = info.closest("li");

        function hideCard(reason) {
          if (!card) return;
          if (card.style.display === "none") return;
          card.style.display = "none";
          card.style.opacity = "0.4";
          hiddenCount++;
          console.log(`⛔ Приховано: ${reason}`);
        }

        // Чорний список компаній
        if (company && [...companyBlackList].some(badCompany => company.includes(badCompany))) {
          hideCard(`компанія: ${company}`);
          return;
        }

        // Чорний список країн
        if (country && [...countryBlackList].some(badCountry => country.includes(badCountry))) {
          hideCard(`країна: ${country}`);
          return;
        }

        // Чорний список назв вакансій
        if (title && [...vacancyNameBlackList].some(badTitle => title.includes(badTitle))) {
          hideCard(`посада: ${title}`);
          return;
        }

        // Дублікати
        if (jobMap.has(company)) {
          const titlesForCompany = jobMap.get(company);
          if (titlesForCompany.has(title)) {
            hideCard(`дублікат: ${company} - ${title}`);
          } else {
            titlesForCompany.add(title);
          }
        } else {
          jobMap.set(company, new Set([title]));
        }
      } catch (err) {
        console.error("Помилка при обробці вакансії #", index, err);
      }
    });

    if (hiddenCount > 0) {
      console.log(`✅ Приховано ${hiddenCount} елементів`);
    }
  }

  // Обробник повідомлень від popup
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "updateBlacklists") {
      companyBlackList = new Set(request.blacklists.companyBlackList.map(s => s.trim().toLowerCase()));
      countryBlackList = new Set(request.blacklists.countryBlackList.map(s => s.trim().toLowerCase()));
      vacancyNameBlackList = new Set(request.blacklists.vacancyNameBlackList.map(s => s.trim().toLowerCase()));
      console.log("✅ Списки оновлено:", {
        companies: companyBlackList.size,
        countries: countryBlackList.size,
        vacancies: vacancyNameBlackList.size
      });
      
      // Перезапустити фільтрацію
      hideDuplicateJobs();
      
      // Відправити відповідь, що оновлення пройшло успішно
      sendResponse({success: true});
    }
    return true; // Дозволити асинхронну відповідь
  });

  // Обробник клавіатури
  document.addEventListener('keydown', function(event) {
    if (event.ctrlKey && event.shiftKey && event.key === 'D') {
      event.preventDefault();
      console.log("🎯 Активація фільтра");
      hideDuplicateJobs();
    }
  });

  // Спостерігач за змінами DOM (для динамічного контенту)
  const observer = new MutationObserver(function(mutations) {
    // Якщо є зміни в списку вакансій, перезапустити фільтрацію
    const hasJobChanges = mutations.some(mutation => 
      mutation.addedNodes.length > 0 && 
      Array.from(mutation.addedNodes).some(node => 
        node.nodeType === 1 && node.querySelector?.('.base-search-card__info')
      )
    );
    
    if (hasJobChanges) {
      setTimeout(hideDuplicateJobs, 100);
    }
  });

  // Запустити спостерігача після завантаження сторінки
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      loadSettings(hideDuplicateJobs);
      observer.observe(document.body, { childList: true, subtree: true });
    });
  } else {
    loadSettings(hideDuplicateJobs);
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();