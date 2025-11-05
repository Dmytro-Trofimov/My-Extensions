(() => {
  const myData = {
    firstName: "Dmytro",
    lastName: "Trofimov",
    fullName: "Dmytro Trofimov",
    email: "trofimovdmytro358@gmail.com",
    phone: "+421944477801",
    address: "Kosice, Slovakia",
    city: "Kosice",
    zip: "04001",
    linkedin: "-",//"https://linkedin.com/in/dmytro",
    //github: "https://github.com/dmytro",
    //website: "https://dmytro.dev",
    position: "Java Developer",
    //company: "MyDreamCompany",
    about: "Java Backend Developer with 5 years of experience designing high-load financial systems (5K+ TPS) for banks and fintech. Led end-to-end development of microservices (Spring Boot, Kafka, K8s), from architecture to zero-downtime deployments with CI/CD and 85%+ test coverage. ",
    resume: "/home/dmytro/WLD/Dmytro-Trofimov-CV.pdf",
    cl: "Dear Solflare hiring team,\n"+

        "I’m excited to apply for the Backend Developer position at your company. With 5 years of experience designing scalable backend systems in high-load fintech and B2B SaaS domains, I’m confident in my ability to bring technical depth and ownership to your engineering team.\n"+

        "In previous roles, I’ve built distributed systems handling thousands of transactions per second, optimized critical flows (cut latency by 40%), and developed secure platforms with 50K+ users — all while maintaining high code quality and test coverage. I work comfortably across the stack: from REST APIs and auth flows (Spring Boot, PostgreSQL, Kafka, Keycloak) to CI/CD pipelines and containerized deployments (Docker, Kubernetes).\n"+

        "What draws me to your team is your focus on innovation and high-availability systems — something I strongly value and continuously pursue in my work. I’m especially motivated by environments where code quality, ownership, and collaboration are at the core.\n"+

        "I’d love the opportunity to bring my skills and mindset to your team, and contribute to products that have real impact. Thank you for considering my application — I look forward to the possibility of speaking further.\n"+

        "Best regards,\n"+
        "Dmytro Trofimov\n"
  };

  const mappings = {
    name: ["name", "fullname", "full_name", "user", "username"],
    firstName: ["first", "firstname", "givenname"],
    lastName: ["last", "lastname", "surname", "familyname"],
    email: ["email", "mail"],
    phone: ["phone", "mobile", "tel"],
    address: ["address", "street"],
    city: ["city", "town"],
    zip: ["zip", "postal", "postcode"],
    linkedin: ["linkedin"],
    github: ["github"],
    website: ["website", "portfolio", "url"],
    position: ["position", "role", "jobtitle", "title"],
    company: ["company", "organization", "employer"],
    about: ["about", "description", "summary", "bio"],
    cl: ["coverletter", "message", "coverLetter", "Message"]
  };

  function fillForm() {
    for (const [key, selectors] of Object.entries(mappings)) {
      const value = myData[key];
      if (!value) continue;

      const input = document.querySelector(
        selectors.map(s => `input[name*="${s}"], textarea[name*="${s}"], input[id*="${s}"], textarea[id*="${s}"]`).join(", ")
      );

      if (input) {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      }
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) {
          fileInput.style.border = "2px dashed green";
          fileInput.title = "👋 Обери свій файл резюме вручну: " + myData.resume;
      }
    }

    console.log("✅ Autofill complete!");
  }

  // Слухаємо сигнал від background
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "fillForm") {
      fillForm();
    }
  });
})();
