(function () {
  "use strict";

  // =========================================================
  // 0. jsPsych・プラグインの確認
  // =========================================================

  var jsPsych = window.jsPsych;

  var HtmlButtonResponse =
    window.jsPsychHtmlButtonResponse;

  var SurveyHtmlForm =
    window.jsPsychSurveyHtmlForm;

  if (!jsPsych) {
    throw new Error(
      "jsPsychが初期化されていません。"
    );
  }

  if (typeof HtmlButtonResponse !== "function") {
    throw new Error(
      "HTML Button Responseプラグインが読み込まれていません。"
    );
  }

  if (typeof SurveyHtmlForm !== "function") {
    throw new Error(
      "Survey HTML Formプラグインが読み込まれていません。"
    );
  }


  // =========================================================
  // 1. Qualtricsから受け取る情報
  // =========================================================

  var PARTICIPANT_ID = String(
    window.CALC_PARTICIPANT_ID || "LOCAL_TEST"
  );

  // 計算課題単独実施用
  // 制御焦点の状況操作は行わない

  var CONDITION = "calc_only";

  // =========================================================
  // 2. 課題の基本設定
  // =========================================================

  var TASK_TIME_LIMIT_MS = 10 * 60 * 1000;

  var TOTAL_MAIN_QUESTIONS = 20;

  var OPERATOR_OPTIONS = [
    { value: "+", label: "＋" },
    { value: "-", label: "－" },
    { value: "*", label: "×" },
    { value: "/", label: "÷" }
  ];


  // =========================================================
  // 3. 本番問題20問
  // =========================================================

  // 正解演算子は参加者側のJavaScriptに含めない

  var MAIN_QUESTIONS = [

    { id: "Q01", numbers: [4, 6, 3, 9], target: 6 },

    { id: "Q02", numbers: [7, 7, 1, 1], target: 3 },

    { id: "Q03", numbers: [5, 4, 6, 8], target: 2 },

    { id: "Q04", numbers: [2, 9, 9, 4], target: 8 },

    { id: "Q07", numbers: [9, 7, 5, 3], target: 1 },

    { id: "Q08", numbers: [7, 7, 5, 2], target: 8 },

    { id: "Q09", numbers: [4, 6, 6, 3], target: 2 },

    { id: "Q10", numbers: [5, 2, 1, 7], target: 4 },

    { id: "Q11", numbers: [8, 1, 8, 4], target: 9 },

    { id: "Q12", numbers: [7, 6, 7, 5], target: 7 },

    { id: "Q13", numbers: [3, 1, 9, 9], target: 5 },

    { id: "Q16", numbers: [8, 5, 4, 5], target: 5 },

    { id: "Q17", numbers: [9, 8, 4, 3], target: 3 },

    { id: "Q19", numbers: [9, 3, 2, 5], target: 1 },

    { id: "Q20", numbers: [1, 5, 8, 8], target: 4 },

    { id: "Q21", numbers: [2, 8, 8, 5], target: 6 },

    { id: "Q22", numbers: [4, 2, 5, 1], target: 9 },

    { id: "Q23", numbers: [6, 3, 1, 6], target: 7 },

    { id: "Q25", numbers: [2, 9, 7, 2], target: 4 },

    { id: "Q29", numbers: [1, 4, 3, 7], target: 6 }

  ];


  if (MAIN_QUESTIONS.length !== TOTAL_MAIN_QUESTIONS) {
    throw new Error(
      "本番問題の数が20問ではありません。"
    );
  }


  // =========================================================
  // 4. 実験中に使用する変数
  // =========================================================

  var mainDeadline = null;

  var mainTimeoutId = null;

  var mainTimeExpired = false;

  var activeMainForm = null;

  var activeMainDialog = null;

  var visibilityHandler = null;


  // =========================================================
  // 5. CSS
  // =========================================================

  function addTaskStyles() {

    if (document.getElementById("calc-task-styles")) {
      return;
    }

    var style = document.createElement("style");

    style.id = "calc-task-styles";

    style.textContent = `
    
      /* =========================================
         本番前のルール確認ページ
         ========================================= */

      .calc-rule-review {
        width: 100%;
        max-width: 760px;
        margin: 12px auto 0;
        padding: 0;
        box-sizing: border-box;
        text-align: left;
        font-size: 16px;
        line-height: 1.8;
        color: #303840;
      }

      .calc-rule-review * {
        box-sizing: border-box;
      }

      /* ページタイトル */

      .calc-rule-review .rule-title {
        margin: 0 0 22px;
        padding: 0 0 14px;
        border-bottom: 2px solid #b4cada;
        text-align: center;
        font-size: 24px;
        font-weight: 700;
        color: #294b68;
      }

      /* =========================================
         問題数・制限時間
         ========================================= */

      .calc-rule-review .rule-summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 24px;
      }

      .calc-rule-review .rule-summary-item {
        padding: 12px 10px;
        background: #f1f5f9;
        border: 1px solid #d8e1e9;
        border-radius: 8px;
        text-align: center;
      }

      .calc-rule-review .rule-summary-label {
        display: block;
        margin-bottom: 2px;
        font-size: 14px;
        color: #49647b;
      }

      .calc-rule-review .rule-summary-number {
        font-size: 32px;
        line-height: 1.4;
        font-weight: 700;
        color: #294b68;
      }

      .calc-rule-review .rule-summary-unit {
        margin-left: 5px;
        font-size: 16px;
        font-weight: 600;
      }

      /* =========================================
         ルールごとのカード
         ========================================= */

      .calc-rule-review .rule-section {
        margin: 0 0 16px;
        border: 1px solid #d8e1e9;
        border-radius: 8px;
        background: #ffffff;
        overflow: hidden;
      }

      /* 各カードの見出し */

      .calc-rule-review .rule-heading {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0;
        padding: 10px 16px;
        background: #eef3f8;
        border-bottom: 1px solid #d8e1e9;
        font-size: 17px;
        font-weight: 700;
        color: #294b68;
        text-align: left;
      }

      .calc-rule-review .rule-icon {
        flex-shrink: 0;
        width: 20px;
        height: 20px;
        stroke: currentColor;
        fill: none;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      /* カード内部 */

      .calc-rule-review .rule-body {
        padding: 12px 18px 14px;
      }

      .calc-rule-review .rule-body p {
        margin: 0 0 10px;
      }

      .calc-rule-review .rule-body ul {
        margin: 0;
        padding-left: 1.3em;
      }

      .calc-rule-review .rule-body li {
        margin: 0 0 7px;
        padding-left: 2px;
      }

      .calc-rule-review .rule-body li:last-child {
        margin-bottom: 0;
      }

      .calc-rule-review strong {
        font-weight: 700;
      }

      /* =========================================
         演算子の表示
         ========================================= */

      .calc-rule-review .rule-operators {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin: 12px 0 16px;
      }

      .calc-rule-review .rule-operator {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 44px;
        height: 44px;
        border: 1px solid #b5c7d8;
        border-radius: 6px;
        background: #ffffff;
        font-size: 25px;
        font-weight: 600;
        line-height: 1;
        color: #294b68;
      }

      /* =========================================
         ページ下部の案内
         ========================================= */

      .calc-rule-review .rule-footer {
        margin: 20px 0 0;
        padding: 4px 8px;
        text-align: center;
        font-size: 15px;
        line-height: 1.8;
      }

      .calc-rule-review .rule-footer p {
        margin: 0;
      }

      /* =========================================
         教示文確認ボタン
         ========================================= */

      #display_stage.calc-rule-review-active
      #jspsych-html-button-response-btngroup {
        display: flex;
        justify-content: center;
        margin-top: 24px;
      }

      #display_stage.calc-rule-review-active .jspsych-btn {
        margin: 0;
        padding: 11px 28px;
        background-color: #e8f1fb;
        border: 1px solid #a9c3df;
        border-radius: 7px;
        color: #23486b;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }

      #display_stage.calc-rule-review-active .jspsych-btn:hover {
        background-color: #d5e6f7;
      }
            /* =========================================
         回答クリアボタン
         ========================================= */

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


      /* クリアボタンのスマートフォン対応 */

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
      /* =========================================
         スマートフォン対応
         ========================================= */

      @media screen and (max-width: 600px) {

        .calc-rule-review {
          margin-top: 4px;
          font-size: 15px;
          line-height: 1.75;
        }

        .calc-rule-review .rule-title {
          font-size: 21px;
          margin-bottom: 16px;
          padding-bottom: 10px;
        }

        .calc-rule-review .rule-summary {
          gap: 10px;
          margin-bottom: 18px;
        }

        .calc-rule-review .rule-summary-number {
          font-size: 28px;
        }

        .calc-rule-review .rule-heading {
          padding: 9px 12px;
          font-size: 16px;
        }

        .calc-rule-review .rule-body {
          padding: 12px;
        }

        .calc-rule-review .rule-section {
          margin-bottom: 12px;
        }

        .calc-rule-review .rule-operators {
          gap: 10px;
        }

        .calc-rule-review .rule-operator {
          width: 40px;
          height: 40px;
          font-size: 23px;
        }

        .calc-rule-review .rule-footer {
          font-size: 14px;
        }

        #display_stage.calc-rule-review-active .jspsych-btn {
          padding: 11px 20px;
          font-size: 15px;
          max-width: 100%;
        }

      }


      html,
      body {
        margin: 0 !important;
        padding: 0 !important;
        min-height: 100%;
        background: #ffffff;
      }

      #display_stage.jspsych-display-element {
        display: block !important;
        width: 100%;
        height: auto !important;
        min-height: 100vh;
        margin: 0 !important;
        padding: 0 !important;
        overflow: visible !important;
      }

      #display_stage .jspsych-content-wrapper {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        flex: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }

      #display_stage #jspsych-content {
        display: block;
        width: min(900px, calc(100% - 40px));
        max-width: 900px;
        height: auto;
        margin: 0 auto !important;
        padding: 24px 0 32px 0;
        box-sizing: border-box;
      }


      /* =========================================
         タイトルページ・終了ページ
         ========================================= */

      .calc-start-page,
      .calc-end-message {
        display: block;
        width: fit-content;
        max-width: min(700px, calc(100% - 32px));
        margin: 0 auto;
        text-align: center;
        font-size: 25px;
        font-weight: 600;
        line-height: 1.8;
      }

      .calc-start-page {
        padding: 32px 16px;
      }

      .calc-start-page p {
        margin: 8px 0;
      }

      .calc-end-message p {
        margin: 8px 0;
      }

      #display_stage.calc-intro-active #jspsych-content,
      #display_stage.calc-end-active #jspsych-content {
        min-height: 100vh;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding: 20px;
      }

      #display_stage.calc-intro-active
      #jspsych-html-button-response-stimulus,

      #display_stage.calc-end-active
      #jspsych-html-button-response-stimulus {
        width: 100%;
        text-align: center;
      }

      #display_stage.calc-intro-active
      #jspsych-html-button-response-btngroup,

      #display_stage.calc-end-active
      #jspsych-html-button-response-btngroup {
        display: flex;
        justify-content: center;
        width: 100%;
        margin-top: 24px;
      }

      #display_stage.calc-intro-active .jspsych-btn,
      #display_stage.calc-end-active .jspsych-btn {
        margin: 0;
        background-color: #e8f1fb;
        color: #23486b;
        border: 1px solid #a9c3df;
        border-radius: 7px;
        padding: 11px 30px;
        font-size: 17px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }

      #display_stage.calc-intro-active .jspsych-btn:hover,
      #display_stage.calc-end-active .jspsych-btn:hover {
        background-color: #d5e6f7;
      }


      /* =========================================
         ルール確認・教示文ページ
         ========================================= */

     /* =========================================
   条件別教示文ページの中央配置
   ========================================= */

#display_stage.calc-condition-active #jspsych-content {

  display: flex !important;

  flex-direction: column;

  justify-content: center;

  align-items: center;

  min-height: 100vh;

  box-sizing: border-box;

  padding: 24px 20px !important;

  margin: 0 auto !important;

}


/* 教示文ボックス */

#display_stage.calc-condition-active
#jspsych-html-button-response-stimulus {

  width: 100%;

  text-align: center;

}


/* 課題開始ボタン */

#display_stage.calc-condition-active
#jspsych-html-button-response-btngroup {

  display: flex;

  justify-content: center;

  width: 100%;

  margin-top: 24px;

}
      .calc-instruction {
        max-width: 760px;
        margin: 12px auto;
        padding: 22px;
        text-align: left;
        line-height: 1.8;
        font-size: 17px;
        background: #ffffff;
        border: 1px solid #dddddd;
        border-radius: 10px;
      }

      .calc-instruction h2 {
        margin: 0 0 14px 0;
        font-size: 23px;
        text-align: center;
      }

      .calc-instruction ul {
        padding-left: 1.5em;
      }

      .calc-instruction li {
        margin-bottom: 10px;
      }

      /* =========================================
   条件別の教示文カード
   ========================================= */

.calc-info-card {
  /* カードの上下に余白を設ける */
  margin: 28px 0 28px 0;

  /* カード内の余白 */
  padding: 21px 25px;

  /* カードの外観 */
  border: 1px solid #cbd8e3;
  border-left: 4px solid #557b9c;
  border-radius: 9px;
  background: #f3f6fa;

  /* 文字の表示 */
  text-align: left;
  font-size: 17px;
  line-height: 1.9;

  /* 控えめな影 */
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

/* カード内の段落 */
.calc-info-card p {
  margin: 0;
}

      /* =========================================
         計算式
         ========================================= */

      .calc-equation {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
        margin: 45px auto 35px auto;
        font-size: clamp(27px, 5vw, 42px);
        font-weight: 600;
      }

      .calc-slot {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 68px;
        height: 58px;
        padding: 0;
        border: 2px solid #777777;
        border-radius: 7px;
        background: #ffffff;
        color: #222222;
        font-size: 29px;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
      }

      .calc-slot.is-active {
        border: 3px solid #285f91;
        background: #edf5ff;
        box-shadow: 0 0 0 2px rgba(40, 95, 145, 0.13);
      }

      .calc-slot:focus-visible,
      .calc-operator-button:focus-visible {
        outline: 3px solid #9bbce5;
        outline-offset: 3px;
      }

      .calc-equation .calc-symbol {
        min-width: 18px;
        text-align: center;
      }


      /* =========================================
         演算子選択
         ========================================= */

      .calc-operator-picker {
        max-width: 600px;
        margin: 0 auto 28px auto;
        text-align: center;
      }

      .calc-operator-picker-label {
        margin-bottom: 11px;
        font-size: 17px;
        font-weight: 600;
      }

      .calc-operator-list {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 12px;
      }

      .calc-operator-button {
        min-width: 62px;
        height: 54px;
        padding: 5px 13px;
        border: 1px solid #777777;
        border-radius: 8px;
        background: #ffffff;
        color: #222222;
        font-size: 27px;
        font-weight: 600;
        cursor: pointer;
      }

      .calc-operator-button:hover {
        background: #f0f4f8;
        border-color: #285f91;
      }

      .calc-picker-status {
        min-height: 1.6em;
        margin: 12px 0 0 0;
        color: #444444;
        font-size: 15px;
        line-height: 1.6;
      }


      /* =========================================
         本番問題・進捗表示
         ========================================= */

      .calc-main-preamble {
        max-width: 760px;
        margin: 18px auto 0 auto;
        text-align: left;
      }

      .calc-progress-label {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        margin-bottom: 8px;
        font-size: 17px;
        font-weight: 600;
      }

      .calc-progress-track {
        width: 100%;
        height: 13px;
        overflow: hidden;
        background: #e5e5e5;
        border-radius: 99px;
      }

      .calc-progress-fill {
        height: 100%;
        background: #356ca5;
        border-radius: 99px;
        transition: width 180ms ease;
      }

      .calc-main-note {
        margin-top: 18px;
        font-size: 16px;
        line-height: 1.7;
      }

      .calc-feedback-message {
        display: none;
        max-width: 720px;
        margin: 18px auto;
        padding: 12px 16px;
        color: #8a1c1c;
        background: #fff1f1;
        border: 1px solid #d99b9b;
        border-radius: 7px;
        font-size: 16px;
        text-align: left;
      }


      /* =========================================
         未回答確認ダイアログ
         ========================================= */

     dialog.calc-dialog[open] {

  /* 画面の上下左右中央に固定 */
  position: fixed !important;
  inset: 0 !important;
  margin: auto !important;
  transform: none !important;

  /* ダイアログの大きさ */
  width: min(520px, calc(100% - 40px));
  max-width: 520px;
  height: fit-content;
  max-height: calc(100vh - 40px);
  box-sizing: border-box;

  /* デザイン */
  padding: 25px;
  background-color: #ffffff;
  border: 1px solid #999999;
  border-radius: 12px;
  box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25);

  text-align: center;
  overflow-y: auto;

}

      .calc-dialog::backdrop {
        background: rgba(0, 0, 0, 0.45);
      }

      .calc-dialog-message {
        margin: 0 0 24px 0;
        font-size: 18px;
        line-height: 1.7;
      }

      .calc-dialog-buttons {
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        gap: 12px;
      }

      .calc-dialog-buttons button {
        min-width: 145px;
        padding: 11px 17px;
        border: 1px solid #555555;
        border-radius: 7px;
        background: #ffffff;
        color: #222222;
        font-size: 16px;
        cursor: pointer;
      }

      .calc-dialog-buttons .calc-dialog-continue {
        color: #ffffff;
        background: #285f91;
        border-color: #285f91;
      }


      /* =========================================
         ボタン
         ========================================= */

      .jspsych-btn {
        margin-top: 16px;
        padding: 10px 24px;
        font-size: 17px;
      }


      /* =========================================
         スマートフォン
         ========================================= */

      @media (max-width: 600px) {

        #display_stage #jspsych-content {
          width: calc(100% - 28px);
          padding-top: 14px;
        }

        .calc-instruction {
          padding: 16px;
          font-size: 15px;
        }

        .calc-equation {
          gap: 5px;
          margin-top: 35px;
        }

        .calc-slot {
          width: 58px;
          height: 50px;
          font-size: 24px;
        }

        .calc-operator-button {
          min-width: 55px;
          height: 49px;
          font-size: 24px;
        }

        .calc-start-page,
        .calc-end-message {
          font-size: 21px;
        }

      }

    `;

    document.head.appendChild(style);
  }


  // =========================================================
  // 6. 共通関数
  // =========================================================

  function escapeHtml(value) {

    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  }


  // ---------------------------------------------------------
  // 演算子欄を作る
  // ---------------------------------------------------------

  function makeOperatorSlot(name, positionLabel) {

    return (

      '<input type="hidden" name="' +
      name +
      '" id="' +
      name +
      '" value="">' +

      '<button type="button" class="calc-slot" ' +
      'data-field="' +
      name +
      '" aria-label="' +
      positionLabel +
      'の演算子欄。未選択" ' +
      'aria-pressed="false" ' +
      'title="演算子を入れる空欄"></button>'

    );

  }


  // ---------------------------------------------------------
  // 計算式を作る
  // ---------------------------------------------------------

  function makeEquationHtml(question) {

    var n = question.numbers;

    var operatorButtons = OPERATOR_OPTIONS.map(
      function (operator) {

        return (

          '<button type="button" ' +
          'class="calc-operator-button" ' +
          'data-operator="' +
          operator.value +
          '" aria-label="演算子 ' +
          operator.label +
          '">' +
          operator.label +
          '</button>'

        );

      }
    ).join("");


    return (

      '<div class="calc-equation" aria-label="計算問題">' +

        '<span class="calc-symbol">' +
        escapeHtml(n[0]) +
        '</span>' +

        makeOperatorSlot("op1", "1つ目") +

        '<span class="calc-symbol">' +
        escapeHtml(n[1]) +
        '</span>' +

        makeOperatorSlot("op2", "2つ目") +

        '<span class="calc-symbol">' +
        escapeHtml(n[2]) +
        '</span>' +

        makeOperatorSlot("op3", "3つ目") +

        '<span class="calc-symbol">' +
        escapeHtml(n[3]) +
        '</span>' +

        '<span class="calc-symbol">＝</span>' +

        '<span class="calc-symbol">' +
        escapeHtml(question.target) +
        '</span>' +

      '</div>' +

      '<div class="calc-operator-picker">' +

        '<div class="calc-operator-picker-label">' +
        '演算子一覧' +
        '</div>' +

        '<div class="calc-operator-list" ' +
        'aria-label="選択できる演算子">' +

          operatorButtons +

        '</div>' +

        '<p class="calc-picker-status" ' +
        'id="calc-picker-status" role="status" ' +
        'aria-live="polite">' +

          '空欄をクリックし、適切な演算子を選択してください。' +

        '</p>' +

      '</div>'

    );

  }


  // ---------------------------------------------------------
  // 演算子選択機能
  // ---------------------------------------------------------

  function bindOperatorPicker(form, responseHistory) {

    var selectedField = null;

    var fieldLabels = {
      op1: "1つ目",
      op2: "2つ目",
      op3: "3つ目"
    };

    var slots = Array.prototype.slice.call(
      form.querySelectorAll(".calc-slot[data-field]")
    );

    var operatorButtons = Array.prototype.slice.call(
      form.querySelectorAll(".calc-operator-button[data-operator]")
    );

    var status = form.querySelector("#calc-picker-status");


    function updateSlotDisplay(slot) {

      var fieldName = slot.getAttribute("data-field");

      var field = form.elements.namedItem(fieldName);

      var selectedOperator = field ? field.value : "";

      var operator = OPERATOR_OPTIONS.find(
        function (item) {
          return item.value === selectedOperator;
        }
      );

      slot.textContent = operator ? operator.label : "";

      slot.setAttribute(
        "aria-label",
        fieldLabels[fieldName] +
        "の演算子欄。" +
        (
          operator
            ? operator.label + "が選択されています"
            : "未選択"
        )
      );

      slot.setAttribute(
        "aria-pressed",
        selectedField === fieldName ? "true" : "false"
      );

      slot.classList.toggle(
        "is-active",
        selectedField === fieldName
      );

    }


    // 空欄をクリックした場合

    slots.forEach(function (slot) {

      slot.addEventListener("click", function () {

        selectedField = slot.getAttribute("data-field");

        slots.forEach(updateSlotDisplay);

        var currentValue =
          form.elements.namedItem(selectedField).value;

        var currentOperator = OPERATOR_OPTIONS.find(
          function (item) {
            return item.value === currentValue;
          }
        );

        if (status) {

          status.textContent =
            fieldLabels[selectedField] +
            "の空欄を選択中です。" +

            (
              currentOperator
                ? "現在は「" +
                  currentOperator.label +
                  "」です。演算子一覧から変更できます。"

                : "下の演算子一覧から演算子を選んでください。"
            );

        }

      });

    });


    // 演算子を選択した場合

    operatorButtons.forEach(function (button) {

      button.addEventListener("click", function () {

        if (!selectedField) {

          if (status) {
            status.textContent =
              "先に演算子を入れる空欄をクリックしてください。";
          }

          return;

        }

        var field =
          form.elements.namedItem(selectedField);

        var operatorValue =
          button.getAttribute("data-operator");

        var operator = OPERATOR_OPTIONS.find(
          function (item) {
            return item.value === operatorValue;
          }
        );

        if (!field || !operator) {
          return;
        }

        field.value = operator.value;

        // 一度でも演算子を選択したことを記録
        responseHistory.everSelected = true;

        field.dispatchEvent(
          new Event("change", { bubbles: true })
        );

        var activeSlot = slots.find(
          function (slot) {
            return (
              slot.getAttribute("data-field") === selectedField
            );
          }
        );

        if (activeSlot) {

          updateSlotDisplay(activeSlot);

          activeSlot.focus();

        }

        if (status) {

          status.textContent =
            fieldLabels[selectedField] +
            "の空欄に「" +
            operator.label +
            "」を入れました。" +
            "別の空欄をクリックすると、そこにも演算子を入れられます。";

        }

      });

    });

    // ---------------------------------------------------------
    // 回答クリアボタン
    // ---------------------------------------------------------

    var clearArea =
      document.createElement("div");

    clearArea.className =
      "calc-clear-area";


    var clearButton =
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

    var equation = form.querySelector(
      ".calc-equation"
    );

    if (equation) {

      equation.insertAdjacentElement(
        "beforebegin",
        clearArea
      );

    }


    // ---------------------------------------------------------
    // ボタンの有効・無効を更新
    // ---------------------------------------------------------

    function updateClearButton() {

      clearButton.disabled =

        countSelected(
          getSelectedOperators(form)
        ) === 0;

    }


    // ---------------------------------------------------------
    // 演算子の変更を監視
    // ---------------------------------------------------------

    ["op1", "op2", "op3"].forEach(function (name) {

      var field =
        form.elements.namedItem(name);

      if (field) {

        field.addEventListener(
          "change",
          updateClearButton
        );

      }

    });


    // ---------------------------------------------------------
    // クリアボタンを押したとき
    // ---------------------------------------------------------

    clearButton.addEventListener("click", function () {


      // ---------------------------------------------------------
      // 制限時間終了後は操作できない
      // ---------------------------------------------------------

      if (mainTimeExpired) {

        return;

      }


      if (

        mainDeadline !== null &&

        Date.now() >= mainDeadline

      ) {

        forceFinishMainTask();

        return;

      }


      // ---------------------------------------------------------
      // すべて未選択の場合は処理しない
      // ---------------------------------------------------------

      if (

        countSelected(
          getSelectedOperators(form)
        ) === 0

      ) {

        return;

      }


      // ---------------------------------------------------------
      // クリア履歴を記録
      // ---------------------------------------------------------

      responseHistory.clearCount += 1;

      responseHistory.everSelected = true;


      // ---------------------------------------------------------
      // 選択済みの演算子をすべて消去
      // ---------------------------------------------------------

      ["op1", "op2", "op3"].forEach(function (name) {

        var field =
          form.elements.namedItem(name);

        if (field) {

          field.value = "";

          field.dispatchEvent(

            new Event(
              "change",
              { bubbles: true }
            )

          );

        }

      });


      // ---------------------------------------------------------
      // 最初の空欄を選択状態にする
      // ---------------------------------------------------------

      selectedField = "op1";


      // ---------------------------------------------------------
      // 画面上の演算子を更新
      // ---------------------------------------------------------

      slots.forEach(updateSlotDisplay);


      // ---------------------------------------------------------
      // 最初の空欄にフォーカス
      // ---------------------------------------------------------

      if (slots[0]) {

        slots[0].focus();

      }


      // ---------------------------------------------------------
      // 案内メッセージ
      // ---------------------------------------------------------

      if (status) {

        status.textContent =

          "回答をクリアしました。演算子を選択してください。";

      }


      // ---------------------------------------------------------
      // ボタンを無効化
      // ---------------------------------------------------------

      updateClearButton();

    });


    // 初期状態を反映

    updateClearButton();

    return {

      focusFirstBlank: function () {

        var emptySlot = slots.find(
          function (slot) {

            var field = form.elements.namedItem(
              slot.getAttribute("data-field")
            );

            return field && field.value === "";

          }
        );

        var target = emptySlot || slots[0];

        if (target) {
          target.focus();
        }

      }

    };

  }


  // ---------------------------------------------------------
  // 選択された演算子を取得
  // ---------------------------------------------------------

  function getSelectedOperators(form) {

    return ["op1", "op2", "op3"].map(
      function (name) {

        var field = form.elements.namedItem(name);

        return field ? field.value : "";

      }
    );

  }


  // ---------------------------------------------------------
  // 選択数を数える
  // ---------------------------------------------------------

  function countSelected(operators) {

    return operators.filter(
      function (operator) {
        return operator !== "";
      }
    ).length;

  }


  // ---------------------------------------------------------
  // 3つすべて同じ演算子か
  // ---------------------------------------------------------

  function areAllThreeTheSame(operators) {

    return (

      operators.length === 3 &&

      operators[0] !== "" &&

      operators[0] === operators[1] &&

      operators[1] === operators[2]

    );

  }


  // ---------------------------------------------------------
  // 最初の未選択欄にフォーカス
  // ---------------------------------------------------------

  function focusFirstBlankSlot(form) {

    var slot = form.querySelector(
      '.calc-slot[data-field="op1"]'
    );

    var names = ["op1", "op2", "op3"];

    for (var i = 0; i < names.length; i++) {

      var field = form.elements.namedItem(names[i]);

      if (field && field.value === "") {

        slot = form.querySelector(
          '.calc-slot[data-field="' + names[i] + '"]'
        );

        break;

      }

    }

    if (slot) {
      slot.focus();
    }

  }


  // ---------------------------------------------------------
  // 現在のフォームを取得
  // ---------------------------------------------------------

  function getFormFromCurrentTrial() {

    return (

      document.querySelector("#jspsych-content form") ||

      document.querySelector("form")

    );

  }


  // ---------------------------------------------------------
  // フォーム送信
  // ---------------------------------------------------------

  function requestFormSubmit(form) {

    if (!form || !form.isConnected) {
      return;
    }

    if (typeof form.requestSubmit === "function") {

      form.requestSubmit();

    } else {

      var submitEvent = new Event("submit", {
        bubbles: true,
        cancelable: true
      });

      form.dispatchEvent(submitEvent);

    }

  }


  // =========================================================
  // 7. 制限時間の管理
  // =========================================================

  function clearMainTimer() {

    if (mainTimeoutId !== null) {

      window.clearTimeout(mainTimeoutId);

      mainTimeoutId = null;

    }

  }


  // ---------------------------------------------------------
  // ダイアログを閉じる
  // ---------------------------------------------------------

  function closeActiveMainDialog() {

    if (activeMainDialog && activeMainDialog.open) {

      activeMainDialog.close();

    }

    activeMainDialog = null;

  }


  // ---------------------------------------------------------
  // 制限時間終了時の処理
  // ---------------------------------------------------------

  function forceFinishMainTask() {

    if (mainTimeExpired) {
      return;
    }

    mainTimeExpired = true;

    clearMainTimer();

    closeActiveMainDialog();

    // 表示中の問題があれば、その時点の回答を確定する

    if (
      activeMainForm &&
      activeMainForm.isConnected
    ) {

      requestFormSubmit(activeMainForm);

    }

  }


  // ---------------------------------------------------------
  // タイマー開始
  // ---------------------------------------------------------

  function startMainTimer() {

    if (
      mainDeadline !== null ||
      mainTimeExpired
    ) {
      return;
    }

    mainDeadline =
      Date.now() + TASK_TIME_LIMIT_MS;


    mainTimeoutId = window.setTimeout(
      function () {

        forceFinishMainTask();

      },
      TASK_TIME_LIMIT_MS
    );


    // タブを非表示にしている間に制限時間を超えた場合

    visibilityHandler = function () {

      if (
        !document.hidden &&
        mainDeadline !== null &&
        Date.now() >= mainDeadline
      ) {

        forceFinishMainTask();

      }

    };

    document.addEventListener(
      "visibilitychange",
      visibilityHandler
    );

  }


  // ---------------------------------------------------------
  // タイマー停止
  // ---------------------------------------------------------

  function stopMainTimer() {

    clearMainTimer();

    if (visibilityHandler) {

      document.removeEventListener(
        "visibilitychange",
        visibilityHandler
      );

      visibilityHandler = null;

    }

    closeActiveMainDialog();

    activeMainForm = null;

  }


  // ---------------------------------------------------------
  // 次の問題を表示できるか
  // ---------------------------------------------------------

  function canShowNextMainQuestion() {

    if (mainTimeExpired) {
      return false;
    }

    if (
      mainDeadline !== null &&
      Date.now() >= mainDeadline
    ) {

      forceFinishMainTask();

      return false;

    }

    return true;

  }


  // =========================================================
  // 8. 未回答確認ダイアログ
  // =========================================================

  function createPartialAnswerDialog(
    message,
    onBack,
    onContinue
  ) {

    var dialog = document.createElement("dialog");

    dialog.className = "calc-dialog";

    dialog.setAttribute("aria-label", "回答の確認");


    var messageElement = document.createElement("p");

    messageElement.className = "calc-dialog-message";

    messageElement.textContent = message;


    var buttons = document.createElement("div");

    buttons.className = "calc-dialog-buttons";


    var backButton = document.createElement("button");

    backButton.type = "button";

    backButton.textContent = "回答に戻る";


    var continueButton = document.createElement("button");

    continueButton.type = "button";

    continueButton.className = "calc-dialog-continue";

    continueButton.textContent = "そのまま次へ進む";


    buttons.appendChild(backButton);

    buttons.appendChild(continueButton);

    dialog.appendChild(messageElement);

    dialog.appendChild(buttons);

    document.body.appendChild(dialog);


    backButton.addEventListener("click", function () {

      dialog.close();

      onBack();

    });


    continueButton.addEventListener("click", function () {

      dialog.close();

      onContinue();

    });


    dialog.addEventListener("close", function () {

      if (activeMainDialog === dialog) {
        activeMainDialog = null;
      }

      if (dialog.parentNode) {
        dialog.parentNode.removeChild(dialog);
      }

    });


    dialog.showModal();

    backButton.focus();

    return dialog;

  }


   // =========================================================
  // 9. 1ページ目：本番試行タイトルページ
  // =========================================================

  var introTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <div class="calc-start-page">

        <p>計算課題（本番）</p>

        <p>
          これから本番の計算課題を行います。
        </p>

      </div>

    `,

    choices: ["ルールを確認する"],

    data: {

      task_phase: "main_intro",

      condition: CONDITION

    },

    on_load: function () {

      document.getElementById("display_stage")
        .classList.add("calc-intro-active");

    },

    on_finish: function () {

      document.getElementById("display_stage")
        .classList.remove("calc-intro-active");

    }

  };

 
  // =========================================================
  // 10. 2ページ目：ルールの再確認
  // =========================================================

  var ruleReviewTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <style>

        /* =========================================
           ルール確認ページ全体
           ========================================= */

        .calc-rule-review {
          width: 100%;
          max-width: 760px;
          margin: 12px auto 0;
          padding: 0;
          box-sizing: border-box;
          text-align: left;
          font-size: 16px;
          line-height: 1.8;
          color: #303840;
        }

        .calc-rule-review * {
          box-sizing: border-box;
        }


        /* =========================================
           ページタイトル
           ========================================= */

        .calc-rule-review .rule-title {
          margin: 0 0 22px;
          padding: 0 0 14px;
          border-bottom: 2px solid #b4cada;
          text-align: center;
          font-size: 24px;
          font-weight: 700;
          color: #294b68;
        }


        /* =========================================
           問題数・制限時間
           ========================================= */

        .calc-rule-review .rule-summary {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 14px;
        }

        .calc-rule-review .rule-summary-item {
          padding: 12px 10px;
          background: #f1f5f9;
          border: 1px solid #d8e1e9;
          border-radius: 8px;
          text-align: center;
        }

        .calc-rule-review .rule-summary-label {
          display: block;
          margin-bottom: 2px;
          font-size: 14px;
          color: #49647b;
        }

        .calc-rule-review .rule-summary-number {
          font-size: 32px;
          line-height: 1.4;
          font-weight: 700;
          color: #294b68;
        }

        .calc-rule-review .rule-summary-unit {
          margin-left: 5px;
          font-size: 16px;
          font-weight: 600;
        }


        /* =========================================
           正解の存在について
           ========================================= */

        .calc-rule-review .rule-solvability {
          margin: 0 0 22px;
          padding: 0 8px;
          font-size: 15px;
          line-height: 1.8;
          text-align: center;
          color: #303840;
        }


        /* =========================================
           各ルールのカード
           ========================================= */

        .calc-rule-review .rule-section {
          margin: 0 0 16px;
          border: 1px solid #d8e1e9;
          border-radius: 8px;
          background: #ffffff;
          overflow: hidden;
        }

        .calc-rule-review .rule-heading {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0;
          padding: 10px 16px;
          background: #eef3f8;
          border-bottom: 1px solid #d8e1e9;
          font-size: 17px;
          font-weight: 700;
          color: #294b68;
          text-align: left;
        }

        .calc-rule-review .rule-icon {
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.7;
          stroke-linecap: round;
          stroke-linejoin: round;
        }

        .calc-rule-review .rule-body {
          padding: 12px 18px 14px;
        }

        .calc-rule-review .rule-body p {
          margin: 0 0 10px;
        }

        .calc-rule-review .rule-body ul {
          margin: 0;
          padding-left: 1.3em;
        }

        .calc-rule-review .rule-body li {
          margin: 0 0 7px;
          padding-left: 2px;
        }

        .calc-rule-review .rule-body li:last-child {
          margin-bottom: 0;
        }

        .calc-rule-review strong {
          font-weight: 700;
        }


        /* =========================================
           演算子の表示例
           ========================================= */

        .calc-rule-review .rule-operators {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin: 12px 0 16px;
        }

        .calc-rule-review .rule-operator {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border: 1px solid #b5c7d8;
          border-radius: 6px;
          background: #ffffff;
          font-size: 25px;
          font-weight: 600;
          line-height: 1;
          color: #294b68;
        }


        /* =========================================
           回答クリアボタンの説明
           ========================================= */

        .calc-rule-review .rule-clear-guide {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-top: 16px;
          padding-top: 14px;
          border-top: 1px solid #d8e1e9;
        }

        .calc-rule-review .rule-clear-example {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          min-height: 40px;
          padding: 8px 20px;
          border: 1px solid #b8c3cd;
          border-radius: 6px;
          background: #ffffff;
          color: #526475;
          font-size: 14px;
          font-weight: 500;
          white-space: nowrap;
          cursor: default;
        }

        .calc-rule-review .rule-body .rule-clear-description {
          flex: 1;
          margin: 0;
          font-size: 15px;
          line-height: 1.7;
        }


        /* =========================================
           計算の優先順位
           ========================================= */

        .calc-rule-review .rule-priority {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin: 0 0 14px;
        }

        .calc-rule-review .rule-priority-item {
          flex: 1;
          min-width: 0;
          padding: 10px 8px;
          border-radius: 6px;
          background: #edf2f7;
          text-align: center;
        }

        .calc-rule-review .rule-priority-symbol {
          display: block;
          color: #294b68;
          font-size: 26px;
          font-weight: 700;
          line-height: 1.5;
        }

        .calc-rule-review .rule-priority-label {
          display: block;
          color: #526475;
          font-size: 14px;
        }

        .calc-rule-review .rule-priority-arrow {
          flex-shrink: 0;
          color: #647e94;
          font-size: 24px;
        }


        /* =========================================
           ページ下部の案内
           ========================================= */

        .calc-rule-review .rule-footer {
          margin: 20px 0 0;
          padding: 4px 8px;
          text-align: center;
          font-size: 15px;
          line-height: 1.8;
        }

        .calc-rule-review .rule-footer p {
          margin: 0;
        }


        /* =========================================
           教示文確認ボタン
           ========================================= */

        #display_stage.calc-rule-review-active
        #jspsych-html-button-response-btngroup {
          display: flex;
          justify-content: center;
          margin-top: 24px;
        }

        #display_stage.calc-rule-review-active .jspsych-btn {
          margin: 0;
          padding: 11px 28px;
          background-color: #e8f1fb;
          border: 1px solid #a9c3df;
          border-radius: 7px;
          color: #23486b;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
        }

        #display_stage.calc-rule-review-active .jspsych-btn:hover {
          background-color: #d5e6f7;
        }


        /* =========================================
           スマートフォン対応
           ========================================= */

        @media screen and (max-width: 600px) {

          .calc-rule-review {
            margin-top: 4px;
            font-size: 15px;
            line-height: 1.75;
          }

          .calc-rule-review .rule-title {
            font-size: 21px;
            margin-bottom: 16px;
            padding-bottom: 10px;
          }

          .calc-rule-review .rule-summary {
            gap: 10px;
            margin-bottom: 12px;
          }

          .calc-rule-review .rule-summary-number {
            font-size: 28px;
          }

          .calc-rule-review .rule-solvability {
            margin-bottom: 18px;
            font-size: 14px;
          }

          .calc-rule-review .rule-heading {
            padding: 9px 12px;
            font-size: 16px;
          }

          .calc-rule-review .rule-body {
            padding: 12px;
          }

          .calc-rule-review .rule-section {
            margin-bottom: 12px;
          }

          .calc-rule-review .rule-operators {
            gap: 10px;
          }

          .calc-rule-review .rule-operator {
            width: 40px;
            height: 40px;
            font-size: 23px;
          }

          .calc-rule-review .rule-clear-guide {
            gap: 10px;
          }

          .calc-rule-review .rule-clear-example {
            padding: 7px 12px;
            font-size: 13px;
          }

          .calc-rule-review .rule-body .rule-clear-description {
            font-size: 14px;
          }

          .calc-rule-review .rule-priority {
            gap: 8px;
          }

          .calc-rule-review .rule-priority-symbol {
            font-size: 24px;
          }

          .calc-rule-review .rule-footer {
            font-size: 14px;
          }

          #display_stage.calc-rule-review-active .jspsych-btn {
            padding: 11px 20px;
            font-size: 15px;
            max-width: 100%;
          }

        }


        @media screen and (max-width: 380px) {

          .calc-rule-review .rule-clear-guide {
            flex-direction: column;
            align-items: center;
          }

          .calc-rule-review .rule-body .rule-clear-description {
            text-align: center;
          }

        }

      </style>


      <div class="calc-rule-review">

        <h2 class="rule-title">
          本番前のルール確認（再掲）
        </h2>


        <!-- =====================================
             問題数・制限時間
             ===================================== -->

        <div class="rule-summary">

          <div class="rule-summary-item">

            <span class="rule-summary-label">
              問題数
            </span>

            <span class="rule-summary-number">
              ${TOTAL_MAIN_QUESTIONS}
            </span>

            <span class="rule-summary-unit">
              問
            </span>

          </div>

          <div class="rule-summary-item">

            <span class="rule-summary-label">
              制限時間
            </span>

            <span class="rule-summary-number">
              ${TASK_TIME_LIMIT_MS / 60000}
            </span>

            <span class="rule-summary-unit">
              分
            </span>

          </div>

        </div>


        <!-- =====================================
             正解の存在について
             ===================================== -->

        <p class="rule-solvability">
          すべての問題には、計算上のルールを満たす
          正解が存在します。
        </p>


        <!-- =====================================
             1. 回答方法
             ===================================== -->

        <section class="rule-section">

          <h3 class="rule-heading">

            <svg class="rule-icon"
                 viewBox="0 0 24 24"
                 aria-hidden="true">

              <rect x="4" y="2"
                    width="16" height="20" rx="2"/>

              <path d="M8 6h8
                       M8 11h2 M14 11h2
                       M8 15h2 M14 15h2
                       M8 19h2 M14 19h2"/>

            </svg>

            1．回答方法

          </h3>

          <div class="rule-body">

            <p>
              空欄をクリックし、
              以下の4種類の演算子から選択します。
            </p>

            <div class="rule-operators"
                 aria-label="足し算、引き算、掛け算、割り算">

              <span class="rule-operator">＋</span>
              <span class="rule-operator">－</span>
              <span class="rule-operator">×</span>
              <span class="rule-operator">÷</span>

            </div>

            <ul>

              <li>
                同じ演算子は複数回使えますが、
                <strong>3つすべてを同じ演算子にはできません。</strong>
              </li>

              <li>
                数字の順序は変更できません。
                括弧も使用できません。
              </li>

            </ul>


            <!-- 回答クリアボタンの説明 -->

            <div class="rule-clear-guide">

              <span class="rule-clear-example">
                回答をクリア
              </span>

              <p class="rule-clear-description">
                選択した演算子をすべて
                未選択の状態に戻せます。
              </p>

            </div>

          </div>

        </section>


        <!-- =====================================
             2. 計算上のルール
             ===================================== -->

        <section class="rule-section">

          <h3 class="rule-heading">

            <svg class="rule-icon"
                 viewBox="0 0 24 24"
                 aria-hidden="true">

              <path d="M9 6h12
                       M9 12h12
                       M9 18h12
                       M3 6h2
                       M3 12h2
                       M3 18h2"/>

            </svg>

            2．計算上のルール

          </h3>

          <div class="rule-body">


            <!-- 計算の優先順位 -->

            <div class="rule-priority">

              <div class="rule-priority-item">

                <span class="rule-priority-symbol">
                  ×　÷
                </span>

                <span class="rule-priority-label">
                  先に計算
                </span>

              </div>

              <span class="rule-priority-arrow"
                    aria-hidden="true">
                →
              </span>

              <div class="rule-priority-item">

                <span class="rule-priority-symbol">
                  ＋　－
                </span>

                <span class="rule-priority-label">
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
                割り算は割り切れる組み合わせに
                してください。
              </li>

              <li>
                計算途中で負の数にならないように
                してください。
              </li>

            </ul>

          </div>

        </section>


        <!-- =====================================
             3. 問題の進め方
             ===================================== -->

        <section class="rule-section">

          <h3 class="rule-heading">

            <svg class="rule-icon"
                 viewBox="0 0 24 24"
                 aria-hidden="true">

              <path d="M3 6l2 2 4-4 M12 6h9
                       M3 12l2 2 4-4 M12 12h9
                       M3 18l2 2 4-4 M12 18h9"/>

            </svg>

            3．問題の進め方

          </h3>

          <div class="rule-body">

            <ul>

              <li>
                すべて未選択の場合は、
                スキップできます。
              </li>

              <li>
                スキップする場合や、
                一部だけ選択して進む場合は
                確認画面が表示されます。
              </li>

              <li>
                <strong>次へ進んだ問題には戻れません。</strong>
              </li>

            </ul>

          </div>

        </section>


        <!-- =====================================
             4. 時間制限について
             ===================================== -->

        <section class="rule-section">

          <h3 class="rule-heading">

            <svg class="rule-icon"
                 viewBox="0 0 24 24"
                 aria-hidden="true">

              <circle cx="12" cy="12" r="9"/>
              <path d="M12 7v5l3 2"/>

            </svg>

            4．時間制限について

          </h3>

          <div class="rule-body">

            <ul>

              <li>
                残り時間は画面に表示されません。
              </li>

              <li>
                制限時間に達すると、
                その時点の問題の回答が確定され、
                課題が終了します。
              </li>

              <li>
                <strong>最初の本番問題が表示された時点から</strong>
                時間の計測が始まります。
              </li>

            </ul>

          </div>

        </section>


        <!-- =====================================
             次のページへの案内
             ===================================== -->

        <div class="rule-footer">

          <p>
           ルールを確認したら、
           下のボタンを押して本番課題を開始してください。
          </p>

        </div>

      </div>

    `,


    // =====================================================
    // 次のページへ進むボタン
    // =====================================================

    choices: [
      "本番課題を開始する"
    ],


    // =====================================================
    // データの記録
    // =====================================================

    data: {

      task_phase: "rule_review",

      condition: CONDITION

    },


    // =====================================================
    // ルール確認ページの表示時
    // =====================================================

    on_load: function () {

      var stage = document.getElementById("display_stage");

      if (stage) {

        stage.classList.add("calc-rule-review-active");

      }

    },


    // =====================================================
    // ルール確認ページの終了時
    // =====================================================

    on_finish: function () {

      var stage = document.getElementById("display_stage");

      if (stage) {

        stage.classList.remove("calc-rule-review-active");

      }

    }

  };

  

  // =========================================================
  // 11. 条件別教示文
  // =========================================================

  // 計算課題単独実施のため、
  // 条件別教示文は提示しない。


 
  // =========================================================
  // 12. 本番問題1問分の作成
  // =========================================================

  function createMainTrial(question, order) {

    var progressPercent =
      (order / TOTAL_MAIN_QUESTIONS) * 100;


    // =====================================================
    // 1. 問題上部の説明・進捗バー
    // =====================================================

    var preamble = `

      <div class="calc-main-preamble">

        <div class="calc-progress-label">

          <span>本番問題</span>

          <strong>
            ${order} / ${TOTAL_MAIN_QUESTIONS}
          </strong>

        </div>

        <div
          class="calc-progress-track"
          role="progressbar"
          aria-label="本番課題の進捗"
          aria-valuemin="0"
          aria-valuemax="${TOTAL_MAIN_QUESTIONS}"
          aria-valuenow="${order}"
        >

          <div
            class="calc-progress-fill"
            style="width: ${progressPercent}%"
          ></div>

        </div>

        <p class="calc-main-note">

          空欄をクリックし、演算子一覧から演算子を選んでください。
          その後「次の問題へ」を押してください。<br>

          分からない場合は、3つとも未選択のまま進むと
          スキップできます。<br>

          スキップ、または未選択の空欄がある状態で進むと、
          確認画面が表示されます。

        </p>

      </div>

    `;


    // =====================================================
    // 2. 問題ごとの回答操作履歴
    // =====================================================

    var responseHistory = {

      clearCount: 0,

      everSelected: false

    };


    var responseConfirmationConfirmed = false;

    var allowNextSubmit = false;

    var submitHandler = null;

    var deadlineClickHandler = null;

    var mainFormForThisTrial = null;

    var sameOperatorMessage = null;


    // =====================================================
    // 3. 制限時間の確認
    // =====================================================

    function deadlineReached() {

      return (

        mainTimeExpired ||

        (
          mainDeadline !== null &&
          Date.now() >= mainDeadline
        )

      );

    }


    // =====================================================
    // 4. 本番問題の設定
    // =====================================================

    return {

      type: SurveyHtmlForm,

      data: {

        task_phase: "main",

        condition: CONDITION

      },

      preamble: preamble,

      html: makeEquationHtml(question),

      button_label:

        order === TOTAL_MAIN_QUESTIONS

          ? "回答を確定して課題を終了する"

          : "次の問題へ",


      // ===================================================
      // 5. 問題表示時の処理
      // ===================================================

      on_load: function () {


        // -------------------------------------------------
        // jsPsychの本番問題フォームを取得
        // -------------------------------------------------

        var stage =
          document.getElementById("display_stage");

        var form = stage
          ? stage.querySelector(
              "#jspsych-survey-html-form"
            )
          : null;


        if (!form) {

          throw new Error(
            "本番問題のフォームが見つかりません。"
          );

        }


        // 演算子入力欄の確認

        var fieldNames = [
          "op1",
          "op2",
          "op3"
        ];

        fieldNames.forEach(function (name) {

          if (!form.elements.namedItem(name)) {

            throw new Error(
              "演算子入力欄が見つかりません：" + name
            );

          }

        });


        mainFormForThisTrial = form;

        activeMainForm = form;


        // -------------------------------------------------
        // 演算子選択・クリアボタンの設定
        // -------------------------------------------------

        var operatorPicker =
          bindOperatorPicker(
            form,
            responseHistory
          );


        // -------------------------------------------------
        // 制限時間終了後の回答操作を防止
        // -------------------------------------------------

        deadlineClickHandler = function (event) {

          if (!deadlineReached()) {
            return;
          }

          event.preventDefault();

          event.stopImmediatePropagation();

          forceFinishMainTask();

        };


        // 演算子の変更処理より先に時間を確認する

        form.addEventListener(

          "click",

          deadlineClickHandler,

          true

        );


        // -------------------------------------------------
        // 演算子を変更した場合、エラー表示を消す
        // -------------------------------------------------

        fieldNames.forEach(function (name) {

          var field =
            form.elements.namedItem(name);

          field.addEventListener(
            "change",
            function () {

              if (sameOperatorMessage) {

                sameOperatorMessage.style.display =
                  "none";

              }

            }
          );

        });


        // =================================================
        // 6. 回答確定前の確認処理
        // =================================================

        submitHandler = function (event) {


          // -----------------------------------------------
          // 制限時間内に確認画面で続行を確定した場合
          // -----------------------------------------------

          if (allowNextSubmit) {

            allowNextSubmit = false;

            closeActiveMainDialog();

            return;

          }


          // -----------------------------------------------
          // 時間切れの場合
          // -----------------------------------------------

          if (deadlineReached()) {

            mainTimeExpired = true;

            clearMainTimer();

            closeActiveMainDialog();

            // 現時点の回答で確定する

            return;

          }


          // -----------------------------------------------
          // 現在の回答を取得
          // -----------------------------------------------

          var operators =
            getSelectedOperators(form);

          var selectedCount =
            countSelected(operators);


          // -----------------------------------------------
          // 3つすべて同じ演算子の場合
          // -----------------------------------------------

          if (areAllThreeTheSame(operators)) {

            event.preventDefault();

            event.stopImmediatePropagation();


            if (!sameOperatorMessage) {

              sameOperatorMessage =
                document.createElement("div");

              sameOperatorMessage.className =
                "calc-feedback-message";

              sameOperatorMessage.setAttribute(
                "role",
                "alert"
              );

              form.appendChild(
                sameOperatorMessage
              );

            }


            sameOperatorMessage.textContent =

              "3つすべてを同じ演算子にすることはできません。" +

              "別の組み合わせを選択してください。";


            sameOperatorMessage.style.display =
              "block";


            focusFirstBlankSlot(form);

            return;

          }


          // -----------------------------------------------
          // 3つすべて選択されている場合
          // -----------------------------------------------

          if (selectedCount === 3) {

            return;

          }


          // -----------------------------------------------
          // 未選択または一部選択の場合
          // -----------------------------------------------

          event.preventDefault();

          event.stopImmediatePropagation();


          // 確認画面の重複表示を防止

          if (
            activeMainDialog &&
            activeMainDialog.open
          ) {

            return;

          }


          var message;


          if (selectedCount === 0) {

            message =

              "3つすべてが未選択です。" +

              "この問題をスキップして次へ進みますか？";

          } else {

            message =

              "未選択の空欄があります。" +

              "このまま次へ進みますか？";

          }


          activeMainDialog =
            createPartialAnswerDialog(

              message,


              // -------------------------------------------
              // 回答に戻る
              // -------------------------------------------

              function () {

                if (deadlineReached()) {

                  forceFinishMainTask();

                  return;

                }


                if (operatorPicker) {

                  operatorPicker.focusFirstBlank();

                } else {

                  focusFirstBlankSlot(form);

                }

              },


              // -------------------------------------------
              // そのまま次へ進む
              // -------------------------------------------

              function () {


                // 確認画面の表示中に時間切れとなった場合

                if (deadlineReached()) {

                  forceFinishMainTask();

                  return;

                }


                // 制限時間内に続行を確定したことを記録

                responseConfirmationConfirmed =
                  true;

                allowNextSubmit = true;


                requestFormSubmit(form);

              }

            );

        };


        // jsPsychの送信処理より先に回答を確認

        form.addEventListener(

          "submit",

          submitHandler,

          true

        );


        // =================================================
        // 7. 制限時間の計測開始
        // =================================================

        // 最初の本番問題でのみ開始される

        startMainTimer();


        // 読み込み中に締切時刻を過ぎていた場合

        if (deadlineReached()) {

          forceFinishMainTask();

        }

      },


      // ===================================================
      // 8. 問題回答後のデータ処理
      // ===================================================

      on_finish: function (data) {


        // -------------------------------------------------
        // 8-1. 回答内容を取得
        // -------------------------------------------------

        var response = data.response || {};

        var operators = [

          response.op1 || "",

          response.op2 || "",

          response.op3 || ""

        ];


        var selectedCount =
          countSelected(operators);


        var allSame =
          areAllThreeTheSame(operators);


        // 3つすべて選択済みで、
        // 同じ演算子3つの組み合わせではない場合

        var validComplete = (

          selectedCount === 3 &&

          !allSame

        );


        // -------------------------------------------------
        // 8-2. クリア履歴の取得
        // -------------------------------------------------

        var clearCount =
          responseHistory.clearCount;


        var everSelected = (

          responseHistory.everSelected ||

          selectedCount > 0 ||

          clearCount > 0

        );


        var clearedWithoutResponse = (

          clearCount > 0 &&

          selectedCount === 0

        );


        // -------------------------------------------------
        // 8-3. 回答状態を判定
        // -------------------------------------------------

        var responseStatus;


        if (mainTimeExpired) {

          responseStatus =
            "timeout_interrupted";

        } else if (selectedCount === 0) {


          if (responseConfirmationConfirmed) {

            responseStatus =
              "skipped_by_participant";

          } else {

            responseStatus =
              "blank_unconfirmed";

          }


        } else if (selectedCount < 3) {

          responseStatus =
            "partial_response";

        } else if (allSame) {

          responseStatus =
            "invalid_same_operator";

        } else {

          responseStatus =
            "complete_response";

        }


        // -------------------------------------------------
        // 8-4. 正答率の分母に含めるか判定
        // -------------------------------------------------

        // 分母に含める条件
        //
        // ① 演算子が1つ以上選択されている
        // ② スキップを確定している
        // ③ クリアボタンを1回以上押している
        //
        // 時間切れの場合も同様に判定する

        var countedAsAttempted = (

          selectedCount > 0 ||

          responseStatus ===
            "skipped_by_participant" ||

          clearCount > 0

        );


        // -------------------------------------------------
        // 8-5. 参加者・問題情報
        // -------------------------------------------------

        data.participant_id =
          PARTICIPANT_ID;

        data.condition =
          CONDITION;

        data.question_id =
          question.id;

        data.question_order =
          order;

        data.question_presented = 1;


        // -------------------------------------------------
        // 8-6. 演算子の回答
        // -------------------------------------------------

        data.op1 =
          operators[0];

        data.op2 =
          operators[1];

        data.op3 =
          operators[2];

        data.selected_operator_count =
          selectedCount;


        // -------------------------------------------------
        // 8-7. クリア履歴
        // -------------------------------------------------

        data.clear_count =
          clearCount;

        data.ever_selected =
          everSelected ? 1 : 0;

        data.cleared_without_response =
          clearedWithoutResponse ? 1 : 0;


        // -------------------------------------------------
        // 8-8. 回答状態
        // -------------------------------------------------

        data.response_status =
          responseStatus;


        // 正答率の分母に含めるか

        data.counted_as_attempted =
          countedAsAttempted ? 1 : 0;


        // 一度でも演算子を選択したか

        data.is_attempted =
          everSelected ? 1 : 0;


        // 有効な完答
        // 時間切れでも3つ選択済みなら採点対象とする

        data.valid_complete_response =
          validComplete ? 1 : 0;


        // 未完答
        // クリア後に未選択で終了した問題も含む
        // ただし、確定したスキップは除く

        data.incomplete_response = (

          (
            selectedCount > 0 &&
            selectedCount < 3
          ) ||

          (
            clearedWithoutResponse &&

            responseStatus !==
              "skipped_by_participant"
          )

        ) ? 1 : 0;


        // スキップを確定したか

        data.skipped_by_participant =

          responseStatus ===
            "skipped_by_participant"

            ? 1

            : 0;


        // 3つすべてが同じ演算子か

        data.all_same_operator =
          allSame ? 1 : 0;


        // 確認画面で続行を選択したか

        data.response_confirmation_confirmed =
          responseConfirmationConfirmed ? 1 : 0;


        // -------------------------------------------------
        // 8-9. 問題ごとの回答時間
        // -------------------------------------------------

        // 単位：ミリ秒
        // クリア操作によるリセットは行わない

        data.response_time_ms =

          typeof data.rt === "number"

            ? data.rt

            : null;


        // -------------------------------------------------
        // 8-10. 時間切れ
        // -------------------------------------------------

        data.time_limit_reached =
          mainTimeExpired ? 1 : 0;

        data.timeout_interrupted =
          mainTimeExpired ? 1 : 0;


        // -------------------------------------------------
        // 8-11. 正誤
        // -------------------------------------------------

        // 本番問題の正解は参加者側に含めない
        // データ出力後に採点する

        data.correct = null;


        // -------------------------------------------------
        // 8-12. イベント処理の解除
        // -------------------------------------------------

        if (mainFormForThisTrial) {


          if (submitHandler) {

            mainFormForThisTrial.removeEventListener(

              "submit",

              submitHandler,

              true

            );

          }


          if (deadlineClickHandler) {

            mainFormForThisTrial.removeEventListener(

              "click",

              deadlineClickHandler,

              true

            );

          }

        }


        closeActiveMainDialog();

        activeMainForm = null;

        mainFormForThisTrial = null;

      }

    };

  }

  // =========================================================
  // 13. CSSの適用
  // =========================================================

  addTaskStyles();


  // =========================================================
  // 14. 本番問題の順番をランダム化
  // =========================================================

  // 参加者ごとに20問の順番を1回だけランダム化する
  // 促進条件・予防条件ともに同じ方法を使用する

  var randomizedQuestions =
    jsPsych.randomization.shuffle(
      MAIN_QUESTIONS.slice()
    );


  var mainQuestionTrials =
    randomizedQuestions.map(
      function (question, index) {

        return {

          timeline: [

            createMainTrial(
              question,
              index + 1
            )

          ],

          conditional_function: function () {

            return canShowNextMainQuestion();

          }

        };

      }
    );


  var mainBlock = {

    timeline: mainQuestionTrials,

    on_timeline_finish: function () {

      stopMainTimer();

    }

  };


  // =========================================================
  // 15. Qualtricsへ渡すデータを作成
  // =========================================================

  function buildCalcTaskExport() {


    var mainRows = jsPsych.data

      .get()

      .filter({
        task_phase: "main"
      })

      .values();


    // 実際に表示された問題をIDで整理

    var rowByQuestionId = {};


    mainRows.forEach(function (row) {

      rowByQuestionId[row.question_id] = row;

    });


    // ------------------------------------------
    // ランダム化された20問すべてを記録
    // ------------------------------------------

    var allTrials = randomizedQuestions.map(

      function (question, index) {

        var row = rowByQuestionId[question.id];


        // --------------------------------------
        // 時間切れなどで表示されなかった問題
        // --------------------------------------

        if (!row) {

          return {

            participant_id: PARTICIPANT_ID,

            condition: CONDITION,

            question_id: question.id,

            question_order: index + 1,

            question_presented: 0,

            op1: "",

            op2: "",

            op3: "",

            selected_operator_count: 0,

                        clear_count: 0,

            ever_selected: 0,

            cleared_without_response: 0,

            response_status: "not_presented",

            response_time_ms: null,

            counted_as_attempted: 0,

            is_attempted: 0,

            valid_complete_response: 0,

            incomplete_response: 0,

            skipped_by_participant: 0,

            timeout_interrupted: 0,

            correct: null

          };

        }


        // --------------------------------------
        // 実際に表示された問題
        // --------------------------------------

        return {

          participant_id: PARTICIPANT_ID,

          condition: CONDITION,

          question_id: row.question_id,

          question_order: row.question_order,

          question_presented: 1,

          op1: row.op1 || "",

          op2: row.op2 || "",

          op3: row.op3 || "",

          selected_operator_count:
            row.selected_operator_count,
          
          clear_count:
            row.clear_count || 0,

          ever_selected:
            row.ever_selected || 0,

          cleared_without_response:
            row.cleared_without_response || 0,

          response_status:
            row.response_status,

          response_time_ms:
            row.response_time_ms,

          counted_as_attempted:
            row.counted_as_attempted,

          is_attempted:
            row.is_attempted,

          valid_complete_response:
            row.valid_complete_response,

          incomplete_response:
            row.incomplete_response,

          skipped_by_participant:
            row.skipped_by_participant,

          timeout_interrupted:
            row.timeout_interrupted,

          correct: null

        };

      }

    );


    // ------------------------------------------
    // 集計対象となる問題
    // ------------------------------------------

    var countableTrials = allTrials.filter(

      function (row) {

        return row.counted_as_attempted === 1;

      }

    );


    // 有効な完答

    var completeTrials = countableTrials.filter(

      function (row) {

        return row.valid_complete_response === 1;

      }

    );


    // スキップ

    var skippedTrials = countableTrials.filter(

      function (row) {

        return row.skipped_by_participant === 1;

      }

    );


    // 一部回答

    var partialTrials = countableTrials.filter(

      function (row) {

        return row.incomplete_response === 1;

      }

    );


    // 時間切れで中断された問題

    var interruptedTrials = allTrials.filter(

      function (row) {

        return row.timeout_interrupted === 1;

      }

    );


    // 実際に表示された問題

    var presentedTrials = allTrials.filter(

      function (row) {

        return row.question_presented === 1;

      }

    );


    // 表示されなかった問題

    var notPresentedTrials = allTrials.filter(

      function (row) {

        return row.question_presented === 0;

      }

    );


    // ------------------------------------------
    // 平均回答時間
    // ------------------------------------------

    function calculateMean(values) {

      if (values.length === 0) {
        return null;
      }

      var total = values.reduce(

        function (sum, value) {

          return sum + value;

        },

        0

      );

      return Math.round(
        total / values.length
      );

    }


    var responseTimes = countableTrials

      .map(function (row) {

        return row.response_time_ms;

      })

      .filter(function (value) {

        return (
          typeof value === "number" &&
          Number.isFinite(value)
        );

      });


    // ------------------------------------------
    // スキップ率
    // ------------------------------------------

    var skipRate = countableTrials.length > 0

      ? skippedTrials.length /
        countableTrials.length * 100

      : null;


    // ------------------------------------------
    // 参加者ごとの集計
    // ------------------------------------------

    var summary = {

      participant_id: PARTICIPANT_ID,

      condition: CONDITION,

      total_questions: TOTAL_MAIN_QUESTIONS,

      presented_question_count:
        presentedTrials.length,

      not_presented_question_count:
        notPresentedTrials.length,

      interrupted_question_count:
        interruptedTrials.length,

      // スキップを含む、取り組み対象となった問題数

      countable_question_count:
        countableTrials.length,

      // スキップを除いて、何らかの回答をした問題数

      answered_question_count:
        countableTrials.length - skippedTrials.length,

      valid_complete_response_count:
        completeTrials.length,

      skipped_question_count:
        skippedTrials.length,

      incomplete_response_count:
        partialTrials.length,

            // クリアボタンを押した総回数

      total_clear_count:
        allTrials.reduce(function (sum, row) {

          return sum + (row.clear_count || 0);

        }, 0),


      // 1回以上クリアした問題数

      cleared_question_count:
        allTrials.filter(function (row) {

          return row.clear_count > 0;

        }).length,


      // クリア後、未選択のまま終了した問題数

      cleared_without_response_count:
        allTrials.filter(function (row) {

          return row.cleared_without_response === 1;

        }).length,

      // 正答率の分母

      accuracy_denominator:
        countableTrials.length,

      // 正誤はデータ出力後に採点する

      correct_count: null,

      accuracy_percent: null,

      // スキップ率

      skip_rate_percent:
        skipRate === null
          ? null
          : Number(skipRate.toFixed(2)),

      // 回答時間の平均

      mean_response_time_ms:
        calculateMean(responseTimes),

      time_limit_reached:
        mainTimeExpired ? 1 : 0

    };


    // ------------------------------------------
    // 保存用データ全体
    // ------------------------------------------

    return {

      schema_version: "1.1",

      task_name: "calculation_task",

      participant_id: PARTICIPANT_ID,

      condition: CONDITION,

      total_questions: TOTAL_MAIN_QUESTIONS,

      planned_question_order:
        randomizedQuestions.map(

          function (question) {

            return question.id;

          }

        ),

      main_trials: allTrials,

      summary: summary,

      scoring_status: "pending_offline"

    };

  }


  // =========================================================
  // 16. 課題終了ページ
  // =========================================================

  var endTrial = {

    type: HtmlButtonResponse,

    stimulus: `

      <div class="calc-end-message">

        <p>以上で計算課題は終了です。</p>

        <p>ご協力ありがとうございました。</p>

        <p>
          下のボタンを押して、
          回答を送信してください。
        </p>

      </div>

    `,

    choices: ["回答を送信する"],

    data: {

      task_phase: "end",

      condition: CONDITION

    },

    on_start: function () {

      stopMainTimer();

    },

    on_load: function () {

      document.getElementById("display_stage")
        .classList.add("calc-end-active");

    },

    on_finish: function () {

      document.getElementById("display_stage")
        .classList.remove("calc-end-active");

    }

  };


  // =========================================================
  // 17. 課題の実行
  // =========================================================

  var timeline = [

    introTrial,

    ruleReviewTrial,

    mainBlock,

    endTrial

  ];

  // =========================================================
  // 18. Qualtrics側から呼び出せるように公開
  // =========================================================

  window.calcTaskTimeline = timeline;

  window.calcTaskExport = buildCalcTaskExport;


})();
