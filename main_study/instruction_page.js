
(function () {
  "use strict";

  // =========================================================
  // 1. 実験条件の取得
  // =========================================================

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

  // ---------------------------------------------------------
  // 促進条件：正答の獲得・より良い結果
  // ---------------------------------------------------------

  var PROMOTION_INSTRUCTION_TEXT = `

    <h3 class="calc-point-heading">

      正答を獲得し、より良い結果を目指す

    </h3>


    <p class="calc-point-intro">

      正解した問題1問につき、
      <strong>1ポイントを獲得できます。</strong>

    </p>


    <div class="calc-point-table">

      <div class="calc-point-item">

        <span class="calc-point-label">
          正解した場合
        </span>

        <span class="calc-point-number">
          ＋1
        </span>

        <span class="calc-point-description">
          ポイント獲得
        </span>

      </div>


      <div class="calc-point-item">

        <span class="calc-point-label">
          正解できなかった場合
        </span>

        <span class="calc-point-number">
          0
        </span>

        <span class="calc-point-description">
          獲得なし
        </span>

      </div>

    </div>


    <p class="calc-point-goal">

      ポイントを獲得できる問題の割合を高め、
      <strong>より高い成績を目指して取り組んでください。</strong>

    </p>

  `;


  // ---------------------------------------------------------
  // 予防条件：誤答の防止・悪い結果の回避
  // ---------------------------------------------------------

  var PREVENTION_INSTRUCTION_TEXT = `

    <h3 class="calc-point-heading">

      誤答を防ぎ、悪い結果を回避する

    </h3>


    <p class="calc-point-intro">

      取り組んだ問題1問につき1ポイントが与えられ、
      正解できなかった場合は
      <strong>1ポイントが減点されます。</strong>

    </p>


    <div class="calc-point-table">

      <div class="calc-point-item">

        <span class="calc-point-label">
          正解した場合
        </span>

        <span class="calc-point-number">
          0
        </span>

        <span class="calc-point-description">
          減点なし
        </span>

      </div>


      <div class="calc-point-item">

        <span class="calc-point-label">
          正解できなかった場合
        </span>

        <span class="calc-point-number">
          －1
        </span>

        <span class="calc-point-description">
          ポイント減点
        </span>

      </div>

    </div>


    <p class="calc-point-goal">

      ポイントを失う問題の割合を抑え、
      <strong>成績が下がることを防ぐように取り組んでください。</strong>

    </p>

  `;


  // =========================================================
  // 3. 条件に応じて教示文を選択
  // =========================================================

  var selectedInstruction;

  if (CONDITION === "promotion") {

    selectedInstruction =
      PROMOTION_INSTRUCTION_TEXT;

  } else if (CONDITION === "prevention") {

    selectedInstruction =
      PREVENTION_INSTRUCTION_TEXT;

  } else {

    throw new Error(
      "実験条件が正しく設定されていません。"
    );

  }


  // =========================================================
  // 4. 表示する教示文のHTML
  // =========================================================

  var instructionHtml =
    selectedInstruction.trim();


  // =========================================================
  // 5. 教示文ページのHTML
  // =========================================================

  window.CALC_TASK_INSTRUCTION_HTML = `

    <style>

      /* =========================================
         1. 教示文ページ全体
         ========================================= */

      .calc-instruction {

        box-sizing: border-box;
        width: 100%;
        max-width: 760px;
        margin: 12px auto;
        padding: 22px;
        text-align: left;
        line-height: 1.8;

      }


      /* =========================================
         2. 共通の説明文
         ========================================= */

      .calc-instruction .calc-point-common {

        margin: 0 0 18px;
        font-size: 16px;
        line-height: 1.8;

      }


      /* =========================================
         3. 条件別の教示文カード
         ========================================= */

      .calc-instruction .calc-info-card {

        margin: 18px 0;
        padding: 20px 22px;

        border: 1px solid #cbd8e3;
        border-left: 4px solid #557b9c;
        border-radius: 9px;

        background: #f3f6fa;

        text-align: left;
        line-height: 1.8;

      }


      /* =========================================
         4. 条件別の見出し
         ========================================= */

      .calc-instruction .calc-point-heading {

        margin: 0 0 14px;

        color: #294b68;
        font-size: 20px;
        font-weight: 700;
        line-height: 1.6;

      }


      /* =========================================
         5. ポイント制の説明
         ========================================= */

      .calc-instruction
      .calc-info-card
      .calc-point-intro {

        margin: 0 0 16px;

        color: #222222;
        font-size: 16px;
        line-height: 1.8;

      }


      /* =========================================
         6. ポイントカードの配置
         ========================================= */

      .calc-instruction .calc-point-table {

        display: grid;

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 12px;
        margin: 16px 0 18px;

      }


      /* =========================================
         7. ポイントカード
         ========================================= */

      .calc-instruction .calc-point-item {

        display: flex;
        flex-direction: column;

        justify-content: center;
        align-items: center;

        box-sizing: border-box;

        min-width: 0;
        min-height: 115px;

        padding: 12px 8px;

        border: 1px solid #cbd8e3;
        border-radius: 8px;

        background: #ffffff;

        text-align: center;

      }


      /* 正解・不正解の見出し */

      .calc-instruction .calc-point-label {

        color: #455b70;
        font-size: 15px;
        font-weight: 600;
        line-height: 1.5;

      }


      /* ポイント数 */

      .calc-instruction .calc-point-number {

        margin: 5px 0;

        color: #294b68;
        font-size: 36px;
        font-weight: 700;
        line-height: 1.3;

      }


      /* ポイント獲得・減点の説明 */

      .calc-instruction .calc-point-description {

        color: #455b70;
        font-size: 14px;
        line-height: 1.5;

      }


      /* =========================================
         8. 条件別の目標
         ========================================= */

      .calc-instruction
      .calc-info-card
      .calc-point-goal {

        margin: 0;

        color: #294b68;
        font-size: 17px;
        line-height: 1.8;

      }

      .calc-instruction .calc-point-goal strong {

        font-weight: 700;

      }


      /* =========================================
         9. 両条件共通の補足説明
         ========================================= */

      .calc-instruction .calc-point-note {

        margin: 14px 2px 0;

        color: #666666;
        font-size: 13px;
        line-height: 1.7;

      }

      .calc-instruction .calc-point-note p {

        margin: 5px 0;

      }


      /* =========================================
         10. スマートフォン対応
         ========================================= */

      @media screen and (max-width: 600px) {

        .calc-instruction {

          padding: 14px;

        }


        .calc-instruction h2 {

          font-size: 20px;

        }


        .calc-instruction .calc-point-common {

          font-size: 14px;

        }


        .calc-instruction .calc-info-card {

          margin: 14px 0;
          padding: 16px 12px;

        }


        .calc-instruction .calc-point-heading {

          margin-bottom: 12px;
          font-size: 17px;

        }


        .calc-instruction
        .calc-info-card
        .calc-point-intro {

          font-size: 14px;

        }


        .calc-instruction .calc-point-table {

          gap: 8px;
          margin: 12px 0 14px;

        }


        .calc-instruction .calc-point-item {

          min-height: 100px;
          padding: 10px 5px;

        }


        .calc-instruction .calc-point-label {

          font-size: 13px;

        }


        .calc-instruction .calc-point-number {

          font-size: 30px;

        }


        .calc-instruction .calc-point-description {

          font-size: 12px;

        }


        .calc-instruction
        .calc-info-card
        .calc-point-goal {

          font-size: 15px;

        }


        .calc-instruction .calc-point-note {

          font-size: 12px;

        }

      }

    </style>


    <div class="calc-instruction">


      <!-- ページタイトル -->

      <h2>

        本番課題への取り組みについて

      </h2>


      <!-- 両条件共通の説明 -->

      <p class="calc-point-common">

        これから行う計算課題では、
        取り組んだ問題の回答結果をもとに
        成績を算出します。

      </p>


      <!-- 条件別の教示文 -->

      <div class="calc-info-card">

        ${instructionHtml}

      </div>


      <!-- 共通の補足説明 -->

      <div class="calc-point-note">

        <p>

          ※成績は、取り組んだ問題数に対する
          最終的な得点の割合で算出します。

        </p>

        <p>

          ※スキップ・未完答は不正解扱いです。
          時間切れ時はその時点の回答で判定し、
          未操作のまま時間切れとなった問題・
          未提示問題は集計対象外です。

        </p>

        <p>

          ※ポイントは課題中には表示されません。

        </p>

      </div>


    </div>

  `;


  })();
