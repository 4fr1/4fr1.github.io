(() => {
  const providerSelect = document.querySelector("#provider");
  const keyField = document.querySelector("#key-field");
  const keyInput = document.querySelector("#api-key");
  const keyProviderLabel = document.querySelector("#key-provider-label");
  const promptInput = document.querySelector("#prompt");
  const charCount = document.querySelector("#char-count");
  const submitButton = document.querySelector("#submit-demo");
  const errorOutput = document.querySelector("#demo-error");
  const answerOutput = document.querySelector("#output-content");
  const modelOutput = document.querySelector("#output-model");
  const providerNames = { gemini: "Gemini", claude: "Claude", deepseek: "DeepSeek" };
  let requestController;

  const connectionMode = () => document.querySelector('input[name="connection"]:checked').value;

  const refreshConnection = () => {
    const usesOwnKey = connectionMode() === "byok";
    if (!usesOwnKey) providerSelect.value = "gemini";
    providerSelect.disabled = !usesOwnKey;
    keyField.hidden = !usesOwnKey;
    keyInput.required = usesOwnKey;
    keyProviderLabel.textContent = `for ${providerNames[providerSelect.value]}`;
  };

  document.querySelectorAll('input[name="connection"]').forEach((input) => {
    input.addEventListener("change", refreshConnection);
  });
  providerSelect.addEventListener("change", refreshConnection);
  promptInput.addEventListener("input", () => {
    charCount.textContent = `${promptInput.value.length} / 1200`;
  });

  const getResponseText = (data) => {
    if (typeof data === "string") return data;
    if (!data || typeof data !== "object") return "";
    if (typeof data.response === "string") return data.response;
    if (typeof data.reply === "string") return data.reply;
    if (typeof data.text === "string") return data.text;
    if (typeof data.output === "string") return data.output;
    if (typeof data.content === "string") return data.content;
    if (Array.isArray(data.content)) {
      return data.content.map((part) => part.text).filter(Boolean).join("\n");
    }
    if (Array.isArray(data.candidates)) {
      return data.candidates
        .flatMap((candidate) => candidate.content?.parts || [])
        .map((part) => part.text)
        .filter(Boolean)
        .join("\n");
    }
    if (Array.isArray(data.choices)) {
      return data.choices.map((choice) => choice.message?.content || choice.text).filter(Boolean).join("\n");
    }
    return "";
  };

  const requestOptions = (provider, prompt, apiKey, signal) => {
    if (provider === "gemini") {
      return {
        url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        options: {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          signal
        }
      };
    }
    if (provider === "claude") {
      return {
        url: "https://api.anthropic.com/v1/messages",
        options: {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true"
          },
          body: JSON.stringify({ model: "claude-haiku-4-5-20251001", max_tokens: 700, messages: [{ role: "user", content: prompt }] }),
          signal
        }
      };
    }
    return {
      url: "https://api.deepseek.com/chat/completions",
      options: {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }] }),
        signal
      }
    };
  };

  const showError = (message) => {
    errorOutput.textContent = message;
    errorOutput.hidden = false;
  };

  submitButton.addEventListener("click", async () => {
    const prompt = promptInput.value.trim();
    const mode = connectionMode();
    const provider = providerSelect.value;
    const apiKey = keyInput.value.trim();
    errorOutput.hidden = true;
    errorOutput.textContent = "";

    if (!prompt) {
      showError("Enter a prompt first.");
      promptInput.focus();
      return;
    }
    if (mode === "byok" && !apiKey) {
      showError("Enter an API key for the selected provider.");
      keyInput.focus();
      return;
    }

    if (requestController) requestController.abort();
    requestController = new AbortController();
    submitButton.disabled = true;
    submitButton.textContent = "PROCESSING...";
    modelOutput.textContent = providerNames[provider].toUpperCase();
    answerOutput.replaceChildren();
    const loading = document.createElement("div");
    loading.className = "loading-state";
    loading.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>Generating response...</span>';
    answerOutput.append(loading);

    try {
      let url;
      let options;
      if (mode === "byok") {
        ({ url, options } = requestOptions(provider, prompt, apiKey, requestController.signal));
      } else {
        url = "https://elcica.xyz/api/ai";
        options = {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ provider, prompt }),
          signal: requestController.signal
        };
      }

      const response = await fetch(url, options);
      const rawBody = await response.text();
      let data;
      try {
        data = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        data = rawBody;
      }
      if (!response.ok) {
        const detail = typeof data === "object" && data
          ? data.error?.message || data.error || data.message
          : data;
        throw new Error(typeof detail === "string" ? detail : `Request failed (HTTP ${response.status}).`);
      }
      const answer = getResponseText(data);
      if (!answer) throw new Error("The response was received, but its format was not recognized.");
      const answerText = document.createElement("div");
      answerText.className = "answer-text";
      answerText.textContent = answer;
      answerOutput.replaceChildren(answerText);
      modelOutput.textContent = `${providerNames[provider].toUpperCase()} · DONE`;
    } catch (error) {
      if (error.name === "AbortError") return;
      answerOutput.replaceChildren();
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const message = document.createElement("p");
      message.textContent = "Could not get a response.";
      const hint = document.createElement("small");
      hint.textContent = mode === "byok"
        ? "Check the API key, browser permissions, and provider support for direct browser requests."
        : "Check the connection or try again later.";
      empty.append(message, hint);
      answerOutput.append(empty);
      showError(error.message || "An error occurred while contacting the service.");
      modelOutput.textContent = "REQUEST FAILED";
    } finally {
      if (mode === "byok") keyInput.value = "";
      submitButton.disabled = false;
      submitButton.innerHTML = 'SEND PROMPT <span aria-hidden="true">↗</span>';
      requestController = null;
    }
  });

  refreshConnection();
})();
