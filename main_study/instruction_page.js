(function () {
  "use strict";

  // =========================================================
  // 1. 実験条件の取得
  // =========================================================

  // Qualtricsから受け取る値
  // "promotion" または "prevention"

  var CONDITION = String(
    window.CALC_CONDITION || ""
  ).toLowerCase();

  if (
    CONDITION !== "promotion" &&
    CONDITION !== "prevention"
  ) {
    throw new Error(
      "実験条件が正しく設定されていません。"
    );
  }

  window.CALC_CONDITION = CONDITION;


  // =========================================================
  // 2. 条件ごとの教示文
  // =========================================================

  // 促進条件

  var PROMOTION_INSTRUCTION_TEXT = `
これから行う計算課題では、回答の正誤をもとに正答率を算出します。<br>
<strong>できるだけ多くの問題に正答し、正答率を高めることを目指して</strong>取り組んでください。
`;


  // 予防条件


  var PREVENTION_INSTRUCTION_TEXT = `
これから行う計算課題では、回答の正誤をもとに正答率を算出します。<br>
<strong>誤答をできるだけ避け、誤答によって正答率が下がることを防ぐ</strong>ように取り組んでください。
`;


  // =========================================================
  // 3. HTML用の文字列処理
  // =========================================================

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }


  // =========================================================
  // 4. 表示する教示文を選択
  // =========================================================

  var selectedInstruction;

  if (CONDITION === "promotion") {
    selectedInstruction = PROMOTION_INSTRUCTION_TEXT;
  } else {
    selectedInstruction = PREVENTION_INSTRUCTION_TEXT;
  }

  var instructionHtml = escapeHtml(
    selectedInstruction.trim()
  ).replace(/\r?\n/g, "<br>");


  // =========================================================
  // 5. 教示文ページのHTML
  // =========================================================

  window.CALC_TASK_INSTRUCTION_HTML = `

    <div class="calc-instruction">

      <h2>本番課題への取り組みについて</h2>

      <p>
        これから、計算課題に取り組んでいただきます。<br>
        課題に取り組む際には、次の点を意識してください。
      </p>

      <div class="calc-info-card">

        <p>
          ${instructionHtml}
        </p>

      </div>

      <p>
        内容を確認したら、ボタンを押して本番課題を開始してください。
      </p>

    </div>

  `;

})();
