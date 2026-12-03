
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
  // 促進条件：ポイントの獲得
  // ---------------------------------------------------------

  var PROMOTION_INSTRUCTION_TEXT = `

    <p>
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
          ポイント獲得なし
        </span>

      </div>

    </div>

    <p class="calc-point-goal">

      <strong>
        取り組んだ問題のうち、
        できるだけ多くの問題で
        ポイントを獲得することを目指してください。
      </strong>

    </p>

    <p class="calc-point-score">

      最終的な成績は、
      取り組んだ問題数に対する
      獲得ポイントの割合で算出します。

    </p>

  `;


  // ---------------------------------------------------------
  // 予防条件：ポイントの損失回避
  // ---------------------------------------------------------

  var PREVENTION_INSTRUCTION_TEXT = `

    <p>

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
          ポイント減点なし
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

      <strong>
        取り組んだ問題のうち、
        できるだけ多くの問題で
        ポイントを失わないことを目指してください。
      </strong>

    </p>

    <p class="calc-point-score">

      最終的な成績は、
      取り組んだ問題数に対する
      残ったポイントの割合で算出します。

    </p>

  `;


  // =========================================================
  // 3. 条件に応じて教示文を選択
  // =========================================================

  var selectedInstruction;

  if (CONDITION === "promotion") {

    selectedInstruction =
      PROMOTION_INSTRUCTION_TEXT;

  } else {

    selectedInstruction =
      PREVENTION_INSTRUCTION_TEXT;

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
         ポイント制の説明
         ========================================= */

      .calc-instruction .calc-point-table {

        display: grid;

        grid-template-columns:
          repeat(2, minmax(0, 1fr));

        gap: 12px;

        margin: 22px 0;

      }


      /* ポイントの表示カード */

      .calc-instruction .calc-point-item {

        display: flex;

        flex-direction: column;

        justify-content: center;

        align-items: center;

        box-sizing: border-box;

        min-width: 0;

        min-height: 140px;

        padding: 15px 8px;

        border: 1px solid #cbd8e3;

        border-radius: 8px;

        background: #ffffff;

        text-align: center;

      }


      /* 正解・不正解の見出し */

      .calc-instruction .calc-point-label {

        display: block;

        margin-bottom: 8px;

        color: #455b70;

        font-size: 14px;

        font-weight: 600;

        line-height: 1.5;

      }


      /* ポイント数 */

      .calc-instruction .calc-point-number {

        display: block;

        color: #294b68;

        font-size: 36px;

        font-weight: 700;

        line-height: 1.4;

      }


      /* ポイントの説明 */

      .calc-instruction .calc-point-description {

        display: block;

        margin-top: 5px;

        color: #455b70;

        font-size: 14px;

        line-height: 1.5;

      }


      /* 条件ごとの目標 */

      .calc-instruction
      .calc-info-card
      .calc-point-goal {

        margin: 22px 0 14px;

        color: #294b68;

        font-size: 18px;

        line-height: 1.9;

      }


      /* 最終的な成績の算出方法 */

      .calc-instruction
      .calc-info-card
      .calc-point-score {

        margin: 14px 0 0;

        padding-top: 14px;

        border-top: 1px solid #cbd8e3;

        font-size: 15px;

        line-height: 1.8;

      }


      /* 両条件共通の採点上の注意 */

      .calc-instruction .calc-point-note {

        margin: 18px 0 22px;

        padding: 14px 16px;

        border: 1px solid #dddddd;

        border-radius: 7px;

        background: #f8f8f8;

        color: #444444;

        font-size: 14px;

        line-height: 1.8;

      }


      .calc-instruction .calc-point-note p {

        margin: 0 0 10px;

      }


      .calc-instruction
      .calc-point-note
      p:last-child {

        margin-bottom: 0;

      }


      .calc-instruction .calc-point-note ul {

        margin: 8px 0 12px;

        padding-left: 1.4em;

      }


      .calc-instruction .calc-point-note li {

        margin-bottom: 5px;

      }


      /* =========================================
         スマートフォン対応
         ========================================= */

      @media screen and (max-width: 600px) {

        .calc-instruction .calc-point-table {

          gap: 8px;

          margin: 16px 0;

        }


        .calc-instruction .calc-point-item {

          min-height: 125px;

          padding: 12px 6px;

        }


        .calc-instruction .calc-point-number {

          font-size: 30px;

        }


        .calc-instruction .calc-point-label,

        .calc-instruction .calc-point-description {

          font-size: 13px;

        }


        .calc-instruction
        .calc-info-card
        .calc-point-goal {

          font-size: 16px;

        }


        .calc-instruction
        .calc-info-card
        .calc-point-score {

          font-size: 14px;

        }


        .calc-instruction .calc-point-note {

          padding: 12px;

          font-size: 13px;

        }

      }

    </style>


    <div class="calc-instruction">

      <h2>
        本番課題への取り組みについて
      </h2>


      <p>

        これから行う計算課題では、
        取り組んだ問題の回答結果に応じて
        ポイントを算出します。

        <br>

        以下の点を意識して課題に回答してください。

      </p>


      <!-- 条件別教示文 -->

      <div class="calc-info-card">

        ${instructionHtml}

      </div>


      <!-- 両条件共通の補足説明 -->

      <div class="calc-point-note">

        <p>
          <strong>ポイントの算出について</strong>
        </p>

        <p>
          以下の場合も、取り組んだ問題として
          成績の算出対象になります。
        </p>

        <ul>

          <li>
            問題をスキップした場合
          </li>

          <li>
            一部の空欄が未選択のまま
            回答を終了した場合
          </li>

          <li>
            回答をクリアした後、
            未選択のまま制限時間に達した場合
          </li>

        </ul>

        <p>
          制限時間に達した場合は、
          その時点での回答内容に基づいて判定します。
        </p>

        <p>
          ただし、一度も演算子を選択せずに
          制限時間に達した問題や、
          表示されなかった問題は
          成績の算出対象になりません。
        </p>

        <p>
          ポイントは課題中には表示されません。
        </p>

      </div>


      <p>

        内容を確認したら、
        ボタンを押して本番課題を開始してください。

      </p>

    </div>

  `;

  })();
