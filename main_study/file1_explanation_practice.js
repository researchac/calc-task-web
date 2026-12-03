(function () {
  "use strict";

  // =========================================================
  // 1. jsPsychプラグインの確認
  // =========================================================

  const HtmlButtonResponse =
    window.jsPsychHtmlButtonResponse;

  if (typeof HtmlButtonResponse !== "function") {
    throw new Error(
      "jsPsychHtmlButtonResponseが読み込まれていません。" +
      "jsPsych本体とHTML Button Responseプラグインを確認してください。"
    );
  }


  // =========================================================
  // 2. 練習問題の設定
  // =========================================================

  const PRACTICE_QUESTION = {
    id: "PRACTICE",
    numbers: [9, 7, 3, 2],
    target: 8,
    answer: ["-", "+", "*"]
  };

  // 演算子の表示
  const OPERATOR_DISPLAY = {
    "+": "＋",
    "-": "－",
    "*": "×",
    "/": "÷"
  };

  // 演算子の選択肢
  const OPERATOR_OPTIONS = [
    { value: "+", label: "＋" },
    { value: "-", label: "－" },
    { value: "*", label: "×" },
    { value: "/", label: "÷" }
  ];


  // =========================================================
  // 3. 練習問題の回答状態
  // =========================================================

  let practiceSelectedOperators = ["", "", ""];

  let activeSlotIndex = -1;


  // =========================================================
  // 4. CSS
  // =========================================================

  function addTaskStyles() {

    if (document.getElementById("calc-task-file1-style")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "calc-task-file1-style";

    style.textContent = `

      /* =====================================================
         1. 全体
         ===================================================== */

      #display_stage #jspsych-content {
        width: 100%;
        max-width: 900px;
        margin: 0 auto;
      }

      .calc-task-page {
        box-sizing: border-box;
        width: 100%;
        max-width: 800px;
        margin: 20px auto;
        padding: 36px 32px;
        background: #ffffff;
        border-radius: 10px;
        text-align: left;
        line-height: 1.8;
        color: #222222;
        font-size: 17px;
      }

      .calc-task-page h1 {
        margin: 0 0 24px;
        font-size: 25px;
        text-align: center;
      }

      .calc-task-page h2 {
        margin: 28px 0 12px;
        font-size: 20px;
      }

      .calc-task-page p {
        margin: 12px 0;
      }

      .calc-task-page ul {
        padding-left: 1.6em;
      }

      .calc-task-page li {
        margin: 8px 0;
      }


      /* =====================================================
         2. 開始画面
         ===================================================== */

      .calc-start-page {
        min-height: 350px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        text-align: center;
      }

      .calc-start-page h1 {
        font-size: 27px;
        margin-bottom: 24px;
      }

      .calc-start-page p {
        text-align: center;
      }


      /* =====================================================
         3. 課題説明
         ===================================================== */

      .calc-instruction-page {
        text-align: left;
      }

      .calc-instruction-box {
        margin: 18px 0;
        padding: 18px 22px;
        background: #f5f6f8;
        border-radius: 8px;
      }

      .calc-instruction-box p:first-child {
        margin-top: 0;
      }

      .calc-instruction-box p:last-child {
        margin-bottom: 0;
      }

      .calc-instruction-note {
        margin-top: 18px;
        padding: 14px 18px;
        border-left: 4px solid #777777;
        background: #f7f7f7;
      }


      /* =====================================================
         4. 新しい課題説明ページ
         ===================================================== */

      .calc-instruction-page.calc-guide {
        max-width: 760px;
        margin: 12px auto;
        padding: 12px 20px;
        font-size: 16px;
        line-height: 1.8;
        color: #303840;
        text-align: left;
      }

      .calc-guide * {
        box-sizing: border-box;
      }

      .calc-guide h1 {
        margin: 0 0 18px;
        padding-bottom: 14px;
        border-bottom: 2px solid #b4cada;
        color: #294b68;
        font-size: 24px;
        font-weight: 700;
        text-align: center;
      }

      .calc-guide .guide-intro {
        margin: 0 0 18px;
        text-align: center;
      }


      /* 問題の表示例 */

      .calc-guide .guide-example {
        margin-bottom: 20px;
        padding: 18px 12px;
        border: 1px solid #d8e1e9;
        border-radius: 8px;
        background: #f1f5f9;
        text-align: center;
      }

      .calc-guide .guide-example-label {
        margin: 0 0 12px;
        color: #526475;
        font-size: 14px;
      }

      .calc-guide .guide-equation {
        display: flex;
        flex-wrap: nowrap;
        justify-content: center;
        align-items: center;
        gap: 8px;
        margin: 12px 0 18px;
        font-size: 28px;
        font-weight: 700;
        white-space: nowrap;
      }

      .calc-guide .guide-slot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        border: 2px solid #8896a2;
        border-radius: 6px;
        background: #ffffff;
      }

      .calc-guide .guide-slot-active {
        border-color: #3569a8;
        background: #e3edf8;
      }

      .calc-guide .guide-action {
        margin: 8px 0;
        font-size: 14px;
      }

      .calc-guide .guide-arrow {
        margin: 4px 0;
        color: #647e94;
        font-size: 24px;
        line-height: 1.3;
      }


      /* 演算子の表示例 */

      .calc-guide .guide-operators {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin: 12px 0;
      }

      .calc-guide .guide-operator {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 46px;
        height: 44px;
        border: 1px solid #a4b3c0;
        border-radius: 6px;
        background: #ffffff;
        color: #294b68;
        font-size: 25px;
        font-weight: 600;
        line-height: 1;
      }


      /* 回答クリアボタンの表示例 */

      .calc-guide .guide-clear-example {
        display: inline-block;
        margin: 2px 0 0;
        padding: 7px 18px;
        border: 1px solid #b8c3cd;
        border-radius: 6px;
        background: #ffffff;
        color: #526475;
        font-size: 14px;
      }


      /* 各説明カード */

      .calc-guide .guide-section {
        margin: 0 0 16px;
        border: 1px solid #d8e1e9;
        border-radius: 8px;
        background: #ffffff;
        overflow: hidden;
      }

      .calc-guide .guide-heading {
        margin: 0;
        padding: 10px 16px;
        border-bottom: 1px solid #d8e1e9;
        background: #eef3f8;
        color: #294b68;
        font-size: 17px;
        font-weight: 700;
        text-align: left;
      }

      .calc-guide .guide-body {
        padding: 14px 18px;
      }

      .calc-guide .guide-body p {
        margin: 0 0 10px;
      }

      .calc-guide .guide-body p:last-child {
        margin-bottom: 0;
      }

      .calc-guide .guide-body ul {
        margin: 0;
        padding-left: 1.3em;
      }

      .calc-guide .guide-body li {
        margin: 0 0 8px;
        padding-left: 2px;
      }

      .calc-guide .guide-body li:last-child {
        margin-bottom: 0;
      }


      /* 計算の優先順位 */

      .calc-guide .guide-priority {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        margin: 0 0 14px;
      }

      .calc-guide .guide-priority-item {
        flex: 1;
        min-width: 0;
        padding: 10px 8px;
        border-radius: 6px;
        background: #edf2f7;
        text-align: center;
      }

      .calc-guide .guide-priority-symbol {
        display: block;
        color: #294b68;
        font-size: 26px;
        font-weight: 700;
      }

      .calc-guide .guide-priority-label {
        display: block;
        color: #526475;
        font-size: 14px;
      }

      .calc-guide .guide-priority-arrow {
        flex-shrink: 0;
        color: #647e94;
        font-size: 24px;
      }


      /* 問題数・制限時間 */

      .calc-guide .guide-summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 14px;
      }

      .calc-guide .guide-summary-item {
        padding: 12px 8px;
        border: 1px solid #d8e1e9;
        border-radius: 7px;
        background: #f1f5f9;
        text-align: center;
      }

      .calc-guide .guide-summary-label {
        display: block;
        color: #526475;
        font-size: 14px;
      }

      .calc-guide .guide-summary-number {
        color: #294b68;
        font-size: 32px;
        font-weight: 700;
        line-height: 1.5;
      }

      .calc-guide .guide-summary-unit {
        margin-left: 4px;
        font-size: 16px;
        font-weight: 600;
      }


      /* 練習問題への案内 */

      .calc-guide .guide-footer {
        margin: 20px 0 0;
        padding: 4px 0;
        font-size: 15px;
        text-align: center;
      }


      /* =====================================================
         5. 練習問題
         ===================================================== */

      .calc-practice-page {
        text-align: center;
      }

      .calc-practice-description {
        margin-bottom: 24px;
      }

      .calc-equation {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 10px;
        margin: 35px auto 28px;
        font-size: 30px;
        font-weight: bold;
      }

      .calc-number {
        min-width: 28px;
      }

      .calc-equals {
        margin: 0 8px;
      }

      .calc-target {
        min-width: 28px;
      }


      /* 演算子を入力する空欄 */

      .calc-operator-slot {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        width: 56px;
        height: 56px;
        padding: 0;
        border: 2px solid #777777;
        border-radius: 7px;
        background: #ffffff;
        color: #222222;
        font-size: 29px;
        font-weight: bold;
        cursor: pointer;
      }

      .calc-operator-slot:hover {
        background: #f0f2f5;
      }

      .calc-operator-slot.is-selected {
        border-color: #777777;
        background: #f5f6f8;
      }

      .calc-operator-slot.is-active {
        border: 3px solid #3569a8;
        background: #edf4fc;
      }


      /* 演算子の選択欄 */

      .calc-picker-label {
        margin: 20px 0 10px;
        font-weight: bold;
      }

      .calc-operator-picker {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        margin: 12px auto 24px;
      }

      .calc-operator-picker[hidden] {
        display: none !important;
      }

      .calc-operator-choice {
        width: 58px;
        height: 52px;
        border: 1px solid #888888;
        border-radius: 7px;
        background: #ffffff;
        color: #222222;
        font-size: 25px;
        cursor: pointer;
      }

      .calc-operator-choice:hover {
        background: #edf4fc;
        border-color: #3569a8;
      }

      .calc-practice-hint {
        margin: 16px 0;
        color: #555555;
        font-size: 15px;
      }

      .calc-practice-error {
        min-height: 28px;
        margin: 15px 0;
        color: #b3261e;
        font-weight: bold;
      }

      /* =====================================================
         6. 回答クリアボタン
         ===================================================== */

      .calc-clear-area {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        box-sizing: border-box;
        width: 100%;
        max-width: 620px;
        margin: 24px auto 0;
        padding: 0 8px;
      }

      .calc-clear-button {
        min-height: 44px;
        padding: 8px 16px;
        border: 1px solid #b8c3cd;
        border-radius: 6px;
        background: #ffffff;
        color: #526475;
        font-size: 14px;
        font-weight: 500;
        font-family: inherit;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color 0.15s ease;
      }

      .calc-clear-button:hover:not(:disabled) {
        background-color: #eef3f8;
        border-color: #8da6bd;
      }

      .calc-clear-button:active:not(:disabled) {
        background-color: #e0e9f1;
      }

      .calc-clear-button:focus-visible {
        outline: 2px solid #6488a6;
        outline-offset: 3px;
      }

      .calc-clear-button:disabled {
        background-color: #f7f7f7;
        border-color: #dddddd;
        color: #aaaaaa;
        cursor: default;
      }


      /* クリアボタンと数式の間隔 */

      #display_stage .calc-clear-area + .calc-equation {
        margin-top: 14px;
      }


      /* 課題説明ページの表示例 */

      .calc-guide .guide-example .calc-clear-area {
        margin: 8px auto 0;
        padding: 0;
      }

      .calc-guide .calc-clear-area .guide-clear-example {
        margin: 0;
        padding: 8px 16px;
      }


      /* スマートフォン対応 */

      @media screen and (max-width: 600px) {

        .calc-clear-area {
          margin-top: 18px;
          padding: 0 4px;
        }

        .calc-clear-button {
          min-height: 44px;
          padding: 8px 12px;
          font-size: 13px;
        }

        #display_stage .calc-clear-area + .calc-equation {
          margin-top: 12px;
        }

      }
     

      /* =====================================================
         7. 正解・解説・終了画面
         ===================================================== */

      .calc-answer-page {
        text-align: center;
      }

      .calc-answer-equation {
        margin: 24px 0;
        font-size: 30px;
        font-weight: bold;
      }

      .calc-answer-box {
        margin: 22px auto;
        padding: 18px 22px;
        background: #f5f6f8;
        border-radius: 8px;
        text-align: left;
      }

      .calc-answer-box p {
        margin: 8px 0;
      }


      /* =====================================================
         8. jsPsychのボタン
         ===================================================== */

      #display_stage .jspsych-btn {
        margin: 24px 5px 10px;
        padding: 12px 28px;
        border: none;
        border-radius: 7px;
        background: #dce8f5;
        color: #222222;
        font-size: 17px;
        cursor: pointer;
      }

      #display_stage .jspsych-btn:hover {
        background: #c8dbee;
      }


      /* =====================================================
         9. スマートフォン対応
         ===================================================== */

      @media screen and (max-width: 600px) {

        .calc-task-page {
          padding: 24px 16px;
          font-size: 15px;
        }

        .calc-task-page h1 {
          font-size: 22px;
        }

        .calc-equation {
          gap: 5px;
          font-size: 24px;
        }

        .calc-operator-slot {
          width: 45px;
          height: 45px;
          font-size: 24px;
        }

        .calc-answer-equation {
          font-size: 24px;
        }

        #display_stage .jspsych-btn {
          padding: 11px 20px;
          font-size: 16px;
          max-width: 100%;
        }


        /* 課題説明ページ */

        .calc-instruction-page.calc-guide {
          padding: 8px;
          margin: 8px auto;
          font-size: 15px;
          line-height: 1.75;
        }

        .calc-guide h1 {
          font-size: 21px;
          margin-bottom: 14px;
        }

        .calc-guide .guide-example {
          padding: 14px 8px;
        }

        .calc-guide .guide-equation {
          gap: 4px;
          font-size: 22px;
        }

        .calc-guide .guide-slot {
          width: clamp(20px, 8vw, 36px);
          height: clamp(20px, 8vw, 36px);
        }

        .calc-guide .guide-operators {
          gap: 10px;
        }

        .calc-guide .guide-operator {
          width: 40px;
          height: 40px;
          font-size: 23px;
        }

        .calc-guide .guide-heading {
          padding: 9px 12px;
          font-size: 16px;
        }

        .calc-guide .guide-body {
          padding: 12px;
        }

        .calc-guide .guide-section {
          margin-bottom: 12px;
        }

        .calc-guide .guide-priority-symbol {
          font-size: 24px;
        }

        .calc-guide .guide-summary-number {
          font-size: 28px;
        }

        .calc-guide .guide-footer {
          font-size: 14px;
        }

      }

      @media screen and (max-width: 380px) {

        .calc-practice-page {
          padding: 18px 8px;
        }

        .calc-equation {
          gap: 3px;
          font-size: 21px;
        }

        .calc-number,
        .calc-target {
          min-width: 16px;
        }

        .calc-equals {
          margin: 0 2px;
        }

        .calc-operator-slot {
          width: 34px;
          height: 38px;
          font-size: 21px;
        }

      }

    `;

    document.head.appendChild(style);

  }


  
  // =========================================================
  // 5. 共通関数
  // =========================================================

  function escapeHtml(value) {

    return String(value).replace(/[&<>"']/g, function (char) {

      const replacements = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };

      return replacements[char];

    });

  }


  // ---------------------------------------------------------
  // 演算子の表示文字を取得
  // ---------------------------------------------------------

  function displayOperator(operator) {

    // 未選択の場合は空文字を返す
    return OPERATOR_DISPLAY[operator] || "";

  }


  // ---------------------------------------------------------
  // 演算子を選択する空欄
  // ---------------------------------------------------------

  function makeOperatorSlot(index) {

    return `
      <button
        type="button"
        class="calc-operator-slot"
        data-slot="${index}"
        aria-label="演算子${index + 1}を選択"
      ></button>
    `;

  }


  // ---------------------------------------------------------
  // 計算式のHTMLを作成
  // ---------------------------------------------------------

  function makeEquationHtml(question) {

    let equationHtml = "";

    question.numbers.forEach(function (number, index) {

      equationHtml += `
        <span class="calc-number">
          ${escapeHtml(number)}
        </span>
      `;

      if (index < 3) {
        equationHtml += makeOperatorSlot(index);
      }

    });

    equationHtml += `
      <span class="calc-equals">＝</span>
      <span class="calc-target">
        ${escapeHtml(question.target)}
      </span>
    `;

    return `
      <div
        id="calc-practice-equation"
        class="calc-equation"
      >
        ${equationHtml}
      </div>
    `;

  }


  // ---------------------------------------------------------
  // 選択済み演算子を取得
  // ---------------------------------------------------------

  function getSelectedOperators() {

    return practiceSelectedOperators.slice();

  }


  // ---------------------------------------------------------
  // 選択済みの演算子数を取得
  // ---------------------------------------------------------

  function countSelected() {

    return practiceSelectedOperators.filter(function (operator) {
      return operator !== "";
    }).length;

  }


  // ---------------------------------------------------------
  // 3つの演算子がすべて同じか確認
  // ---------------------------------------------------------

  function areAllThreeTheSame(operators) {

    return (
      operators.length === 3 &&
      operators.every(function (operator) {
        return operator === operators[0];
      })
    );

  }


  // ---------------------------------------------------------
  // 次に入力する空欄を探す
  // ---------------------------------------------------------

  function focusFirstBlankSlot() {

    return practiceSelectedOperators.findIndex(function (operator) {
      return operator === "";
    });

  }


   // =========================================================
  // 6. 練習問題の演算子選択機能
  // =========================================================

  function renderPracticeSlots() {

    const slots = document.querySelectorAll(
      "#calc-practice-equation .calc-operator-slot"
    );

    slots.forEach(function (slot, index) {

      const selectedOperator =
        practiceSelectedOperators[index];

      slot.textContent =
        displayOperator(selectedOperator);

      slot.classList.toggle(
        "is-selected",
        selectedOperator !== ""
      );

      slot.classList.toggle(
        "is-active",
        index === activeSlotIndex
      );

      slot.setAttribute(
        "aria-pressed",
        String(index === activeSlotIndex)
      );

      slot.setAttribute(
        "aria-label",
        selectedOperator
          ? `演算子${index + 1}：${displayOperator(selectedOperator)}。変更する`
          : `演算子${index + 1}を選択`
      );

    });

  }


  // ---------------------------------------------------------
  // 演算子選択機能を設定
  // ---------------------------------------------------------

  function bindOperatorPicker() {

    const equation = document.getElementById(
      "calc-practice-equation"
    );

    const picker = document.getElementById(
      "calc-practice-picker"
    );

    if (!equation || !picker) {
      return;
    }


    // ---------------------------------------------------------
    // 空欄をクリックしたとき
    // ---------------------------------------------------------

    equation.addEventListener("click", function (event) {

      const slot =
        event.target.closest(".calc-operator-slot");

      if (!slot) {
        return;
      }

      activeSlotIndex =
        Number(slot.dataset.slot);

      renderPracticeSlots();

      picker.hidden = false;

    });


    // ---------------------------------------------------------
    // 演算子を選択したとき
    // ---------------------------------------------------------

    picker.addEventListener("click", function (event) {

      const choice = event.target.closest(
        ".calc-operator-choice"
      );

      if (!choice) {
        return;
      }

      if (
        activeSlotIndex < 0 ||
        activeSlotIndex > 2
      ) {
        return;
      }

      const selectedOperator =
        choice.dataset.operator;

      if (!OPERATOR_DISPLAY[selectedOperator]) {
        return;
      }


      // 選択した演算子を保存

      practiceSelectedOperators[activeSlotIndex] =
        selectedOperator;


      // 次の空欄をアクティブにする

      activeSlotIndex =
        focusFirstBlankSlot();


      // 表示を更新する

      renderPracticeSlots();


      // 演算子選択欄を閉じる

      picker.hidden = true;

    });


    // ---------------------------------------------------------
    // 回答クリアボタン
    // ---------------------------------------------------------

    const clearArea =
      document.createElement("div");

    clearArea.className =
      "calc-clear-area";


    const clearButton =
      document.createElement("button");

    clearButton.type = "button";

    clearButton.className =
      "calc-clear-button";

    clearButton.textContent =
      "回答をクリア";

    clearButton.disabled = true;


    clearArea.appendChild(clearButton);


    // ---------------------------------------------------------
    // 数式の右上にクリアボタンを配置
    // ---------------------------------------------------------

    equation.insertAdjacentElement(
      "beforebegin",
      clearArea
    );


    // ---------------------------------------------------------
    // ボタンの有効・無効を更新
    // ---------------------------------------------------------

    function updateClearButton() {

      clearButton.disabled =
        countSelected() === 0;

    }


    // 演算子を選択した場合

    picker.addEventListener(
      "click",
      updateClearButton
    );


    // ---------------------------------------------------------
    // クリアボタンを押した場合
    // ---------------------------------------------------------

    clearButton.addEventListener("click", function () {


      // すべての演算子を消去

      practiceSelectedOperators =
        ["", "", ""];


      // 最初の空欄を選択状態にする

      activeSlotIndex = 0;


      // 空欄の表示を更新

      renderPracticeSlots();


      // 演算子一覧を表示

      picker.hidden = false;


      // エラーメッセージを消去

      const errorMessage =
        document.getElementById(
          "calc-practice-error"
        );

      if (errorMessage) {

        errorMessage.textContent = "";

      }


      // 最初の空欄にフォーカス

      const firstSlot =
        equation.querySelector(
          '.calc-operator-slot[data-slot="0"]'
        );

      if (firstSlot) {

        firstSlot.focus();

      }


      // クリアボタンを無効化

      updateClearButton();

    });


    // ---------------------------------------------------------
    // 初期表示
    // ---------------------------------------------------------

    renderPracticeSlots();

    updateClearButton();

  }

  // =========================================================
  // 7. 練習問題の回答チェック
  // =========================================================

  function bindPracticeValidation() {

    const submitButton =
      document.querySelector(
        "#jspsych-html-button-response-btngroup .jspsych-btn"
      ) ||
      document.querySelector(".jspsych-btn");

    const errorMessage = document.getElementById(
      "calc-practice-error"
    );

    if (!submitButton || !errorMessage) {
      return;
    }


    // 回答ボタンが押されたときに確認する

    submitButton.addEventListener(
      "click",
      function (event) {

        const operators = getSelectedOperators();

        let errorText = "";


        // 3つすべて選択されているか

        if (countSelected() !== 3) {

          errorText =
            "3つすべての□に演算子を選択してください。";

        }


        // 3つとも同じ演算子になっていないか

        else if (areAllThreeTheSame(operators)) {

          errorText =
            "3つとも同じ演算子になっています。選択を見直してください。";

        }


        // 入力に不備がある場合

        if (errorText !== "") {

          event.preventDefault();

          event.stopImmediatePropagation();

          errorMessage.textContent = errorText;

          const firstBlank = focusFirstBlankSlot();

          if (firstBlank >= 0) {
            activeSlotIndex = firstBlank;
            renderPracticeSlots();
          }

        }

      },
      true
    );

  }


  // =========================================================
  // 8. 課題開始画面
  // =========================================================

  const introTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <div class="calc-task-page calc-start-page">

        <h1>計算課題（練習）</h1>

        <p>
          はじめに課題の説明が表示されます。
        </p>

        <p>
          説明をしっかり読んだうえで、練習問題に取り組んでください。
        </p>

      </div>

    `,

    choices: [
      "課題説明へ進む"
    ]

  };


  
  // =========================================================
  // 9. 課題説明
  // =========================================================

  const instructionTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <div class="calc-task-page calc-instruction-page calc-guide">

        <h1>課題の説明</h1>

        <p class="guide-intro">
          数字と演算子を用いた計算課題に
          取り組んでいただきます。
        </p>


        <!-- =============================================
             問題の表示例
             ============================================= -->

        <div class="guide-example">

          <p class="guide-example-label">
            問題の表示例
          </p>


          <!-- 回答クリアボタンの表示例 -->

          <div class="calc-clear-area">

            <span class="guide-clear-example">
              回答をクリア
            </span>

          </div>


          <!-- 数式の表示例 -->

          <div class="guide-equation"
               aria-label="2、空欄、3、空欄、4、空欄、5、イコール5">

            <span>2</span>

            <span class="guide-slot guide-slot-active"></span>

            <span>3</span>

            <span class="guide-slot"></span>

            <span>4</span>

            <span class="guide-slot"></span>

            <span>5</span>

            <span>＝</span>

            <span>5</span>

          </div>


          <p class="guide-action">
            空欄をクリックして演算子を選択
          </p>


          <div class="guide-arrow" aria-hidden="true">
            ↓
          </div>


          <!-- 演算子一覧の表示例 -->

          <div class="guide-operators">

            <span class="guide-operator">＋</span>

            <span class="guide-operator">－</span>

            <span class="guide-operator">×</span>

            <span class="guide-operator">÷</span>

          </div>

        </div>

        <!-- =============================================
             1. 回答方法
             ============================================= -->

        <section class="guide-section">

          <h2 class="guide-heading">
            1．回答方法
          </h2>

          <div class="guide-body">

            <p>
              <strong>等式が成立するように、</strong>
              3つの空欄に演算子を1つずつ選択してください。
            </p>

            <ul>

              <li>
                同じ演算子は複数回使用できます。
                ただし、<strong>3つすべてを
                同じ演算子にはできません。</strong>
              </li>

              <li>
                数字の順序は変更できません。
                括弧も使用できません。
              </li>

              <li>
                <strong>「回答をクリア」</strong>で、
                すべての空欄を未選択に戻せます。
              </li>

            </ul>

          </div>

        </section>


        <!-- =============================================
             2. 計算上のルール
             ============================================= -->

        <section class="guide-section">

          <h2 class="guide-heading">
            2．計算上のルール
          </h2>

          <div class="guide-body">

            <!-- 計算の優先順位 -->

            <div class="guide-priority">

              <div class="guide-priority-item">

                <span class="guide-priority-symbol">
                  ×　÷
                </span>

                <span class="guide-priority-label">
                  先に計算
                </span>

              </div>

              <span class="guide-priority-arrow"
                    aria-hidden="true">
                →
              </span>

              <div class="guide-priority-item">

                <span class="guide-priority-symbol">
                  ＋　－
                </span>

                <span class="guide-priority-label">
                  後に計算
                </span>

              </div>

            </div>

            <ul>

              <li>
                同じ優先順位の計算は
                左から順に行います。
              </li>

              <li>
                割り算は、割り切れる組み合わせに
                してください。
              </li>

              <li>
                計算途中で負の数にならないように
                してください。
              </li>

            </ul>

          </div>

        </section>


        <!-- =============================================
             3. 本番の課題について
             ============================================= -->

        <section class="guide-section">

          <h2 class="guide-heading">
            3．本番の課題について
          </h2>

          <div class="guide-body">

            <div class="guide-summary">

              <div class="guide-summary-item">

                <span class="guide-summary-label">
                  問題数
                </span>

                <span class="guide-summary-number">
                  20
                </span>

                <span class="guide-summary-unit">
                  問
                </span>

              </div>

              <div class="guide-summary-item">

                <span class="guide-summary-label">
                  制限時間
                </span>

                <span class="guide-summary-number">
                  10
                </span>

                <span class="guide-summary-unit">
                  分
                </span>

              </div>

            </div>

            <p>
              問題は参加者ごとに異なる順序で
              表示されます。
            </p>

            <p>
              すべての問題には、
              計算上のルールを満たす正解が存在します。
            </p>

          </div>

        </section>


        <!-- =============================================
             練習問題への案内
             ============================================= -->

        <div class="guide-footer">

          <p>
            まずは次の練習問題で、
            回答方法を確認してください。
          </p>

        </div>

      </div>

    `,

    choices: [
      "練習問題へ進む"
    ]

  };



  // =========================================================
  // 10. 練習問題
  // =========================================================

  const practiceTrial = {

    type: HtmlButtonResponse,

    stimulus: function () {

      return `

        <div class="calc-task-page calc-practice-page">

          <h1>練習問題</h1>

          <p class="calc-practice-description">
            次の式が成り立つように、3つの□に演算子を選択してください。
          </p>

          ${makeEquationHtml(PRACTICE_QUESTION)}

          <p class="calc-picker-label">
            演算子を選択してください。
          </p>

          <div
            id="calc-practice-picker"
            class="calc-operator-picker"
            hidden
          >

            ${OPERATOR_OPTIONS.map(function (option) {

              return `
                <button
                  type="button"
                  class="calc-operator-choice"
                  data-operator="${option.value}"
                >
                  ${option.label}
                </button>
              `;

            }).join("")}

          </div>


          <p class="calc-practice-hint">
            空欄をクリックすると、演算子を選択できます。<br>
            選択した演算子を変更する場合は、
            もう一度その空欄をクリックしてください。
          </p>


          <p
            id="calc-practice-error"
            class="calc-practice-error"
            aria-live="polite"
          ></p>

        </div>

      `;

    },


    choices: [
      "回答を確定する"
    ],


    // 練習問題を開始するとき

    on_start: function () {

      practiceSelectedOperators = ["", "", ""];

      activeSlotIndex = -1;

    },


    // 画面が表示されたとき

    on_load: function () {

      bindOperatorPicker();

      bindPracticeValidation();

    },


    // 練習問題の回答を保存

    on_finish: function (data) {

      const operators = getSelectedOperators();

      data.question_id = PRACTICE_QUESTION.id;

      data.question_numbers =
        PRACTICE_QUESTION.numbers.slice();

      data.question_target =
        PRACTICE_QUESTION.target;

      data.practice_operators =
        operators.slice();

      data.practice_selected_count =
        countSelected();

      data.practice_answer_correct =
        operators.every(function (operator, index) {

          return operator === PRACTICE_QUESTION.answer[index];

        });

    }

  };


  // =========================================================
  // 11. 練習問題の正解・解説
  // =========================================================

  const practiceAnswerTrial = {

    type: HtmlButtonResponse,

    stimulus: function () {

      const selectedOperators = getSelectedOperators();

      const selectedExpression =
        PRACTICE_QUESTION.numbers.map(function (number, index) {

          let result = String(number);

          if (index < 3) {

            result +=
              " " +
              displayOperator(selectedOperators[index]) +
              " ";

          }

          return result;

        }).join("") +
        " ＝ " +
        PRACTICE_QUESTION.target;


      return `

        <div class="calc-task-page calc-answer-page">

          <h1>練習問題の正解と解説</h1>

          <h2>あなたの回答</h2>

          <div class="calc-answer-equation">
            ${escapeHtml(selectedExpression)}
          </div>


          <h2>正解</h2>

          <div class="calc-answer-equation">
            9 － 7 ＋ 3 × 2 ＝ 8
          </div>


          <div class="calc-answer-box">

            <p>
              この問題の正解は、
              <strong>9 － 7 ＋ 3 × 2 ＝ 8</strong>
              です。
            </p>

            <p>
              掛け算と割り算は、足し算と引き算より先に計算します。
            </p>

            <p>
              そのため、まず 3 × 2 ＝ 6 を計算します。
            </p>

            <p>
              次に、9 － 7 ＋ 6 を左から順に計算します。
            </p>

            <p>
              9 － 7 ＝ 2、2 ＋ 6 ＝ 8 となります。
            </p>

          </div>


          <p>
            以上が計算課題の流れとなります。
          </p>

          <p>
            「次へ進む」を押してください。
          </p>

        </div>

      `;

    },


    choices: [
      "次へ進む"
    ]

  };


  // =========================================================
  // 12. 課題説明・練習試行の完了画面
  // =========================================================

  const completionTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <div class="calc-task-page calc-answer-page">

        <h1>課題説明・練習試行は終了です</h1>

        <div class="calc-answer-box">

          <p>
            次へ進むと、「03.質問紙に回答」へ移ります。
          </p>

          <p>
            内容を確認したら、下のボタンを押してください。
          </p>

        </div>

      </div>

    `,

    choices: [
      "次へ進む"
    ]

  };


  // =========================================================
  // 13. タイムラインの作成
  // =========================================================

  addTaskStyles();

  const timeline = [
    introTrial,
    instructionTrial,
    practiceTrial,
    practiceAnswerTrial,
    completionTrial
  ];


  // =========================================================
  // 14. Qualtrics側から参照するための公開
  // =========================================================

  window.calcTaskTimeline = timeline;

  console.log(
    "ファイル1：課題説明＋練習試行のタイムラインを準備しました。"
  );

})();
