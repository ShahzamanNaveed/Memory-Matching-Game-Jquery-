$(function () {

  const EMOJIS = ['🍕', '🎸', '🚀', '🦊', '🌈', '🎩', '🐬', '💎', '🍄', '🦋', '🎯', '🔮', '🌻', '🦄', '🐙', '🎪'];

  let flipped = [], locked = false, moves = 0, matched = 0, total = 0;
  let timerInterval = null, seconds = 0;

  /* ── Utilities ── */

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ── Timer ── */

  function startTimer() {
    clearInterval(timerInterval);
    seconds = 0;
    $('#timer').text('0s');
    timerInterval = setInterval(() => {
      seconds++;
      $('#timer').text(seconds + 's');
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
  }

  /* ── Game Initialisation ── */

  function initGame() {
    const pairCount = parseInt($('#difficulty').val());
    total = pairCount;
    moves = 0;
    matched = 0;
    flipped = [];
    locked = false;

    $('#moves').text(0);
    $('#pairs').text(0);
    stopTimer();
    startTimer();
    $('#win-overlay').removeClass('show');

    const cols = pairCount === 10 ? 5 : (pairCount === 12 ? 6 : 4);
    const rows = Math.ceil((pairCount * 2) / cols);

    // Calculate the largest card size that fits inside the viewport
    const headerH = $('header').outerHeight(true) || 60;
    const statsH = $('.stats-bar').outerHeight(true) || 60;
    const controlsH = $('.controls').outerHeight(true) || 50;
    const bodyGap = parseFloat($('body').css('gap')) || 12;
    const padV = parseFloat($('body').css('padding-top')) * 2 || 32;

    const availH = window.innerHeight - headerH - statsH - controlsH - (bodyGap * 5) - padV - 40; // extra padding for glassmorphism layout
    const availW = window.innerWidth - (parseFloat($('body').css('padding-left')) * 2 || 16) - 40;

    const gapPx = Math.max(8, Math.min(16, window.innerWidth * 0.015));
    const cardFromH = (availH - gapPx * (rows - 1)) / rows;
    const cardFromW = (availW - gapPx * (cols - 1)) / cols;
    const cardSize = Math.floor(Math.min(cardFromH, cardFromW, 130));

    const gridW = cardSize * cols + gapPx * (cols - 1);
    $('#grid').css({
      'grid-template-columns': `repeat(${cols}, ${cardSize}px)`,
      'gap': `${gapPx}px`,
      'width': `${gridW}px`
    });

    // Scale emoji font relative to card size
    const emojiFontSize = Math.max(14, Math.floor(cardSize * 0.42));
    $(':root').css('--card-emoji-size', emojiFontSize + 'px');

    // Build and shuffle the card deck
    const emojis = shuffle(EMOJIS).slice(0, pairCount);
    const cards = shuffle([...emojis, ...emojis]);

    const $grid = $('#grid').empty();
    cards.forEach((emoji, i) => {
      const $card = $(`
        <div class="card" data-emoji="${emoji}" data-index="${i}"
             style="width:${cardSize}px; height:${cardSize}px;">
          <div class="card-inner">
            <div class="card-face card-back"></div>
            <div class="card-face card-front">${emoji}</div>
          </div>
        </div>
      `);
      $grid.append($card);
    });

    // Brief peek so the player can preview the cards
    $('.card').addClass('flipped');
    setTimeout(() => $('.card').removeClass('flipped'), 900);
  }

  /* ── Card Click Handler ── */

  $(document).on('click', '.card', function () {
    const $card = $(this);
    if (locked || $card.hasClass('flipped') || $card.hasClass('matched')) return;

    $card.addClass('flipped');
    flipped.push($card);

    if (flipped.length === 2) {
      locked = true;
      moves++;
      $('#moves').text(moves);

      const [$a, $b] = flipped;

      if ($a.data('emoji') === $b.data('emoji')) {
        // ✅ Match
        setTimeout(() => {
          $a.addClass('matched').removeClass('flipped');
          $b.addClass('matched').removeClass('flipped');
          matched++;
          $('#pairs').text(matched);
          flipped = [];
          locked = false;

          if (matched === total) {
            stopTimer();
            setTimeout(() => {
              $('#win-stats').html(
                `Solved in <strong>${moves} moves</strong> and <strong>${seconds} seconds</strong>`
              );
              $('#win-overlay').addClass('show');
            }, 800);
          }
        }, 500);

      } else {
        // ❌ No match — shake then flip back
        setTimeout(() => {
          $a.addClass('shake');
          $b.addClass('shake');
          setTimeout(() => {
            $a.removeClass('flipped shake');
            $b.removeClass('flipped shake');
            flipped = [];
            locked = false;
          }, 500);
        }, 700);
      }
    }
  });

  /* ── Controls ── */

  $('#btn-restart, #btn-play-again').on('click', initGame);
  $('#difficulty').on('change', initGame);
  $(window).on('resize', initGame);

  // Kick off
  initGame();

});