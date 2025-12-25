// 伸びるリストメニュー
/*
$(function() {
  $('#box > dd').hide();
  $('#box > dt').click(function() {
    $(this).next().slideToggle();
    $('#box > dt').not($(this)).next('#box > dd').slideUp();
  });
});
*/

// TOPへふわっと戻るボタンを作ろう（jQuery・スムーススクロール）
// $(document).ready(function () {
//     $("#goto_top").hide();
//     $(function () {
//         $(window).scroll(function () {
//             if ($(this).scrollTop() > 100) {
//                 $('#goto_top').fadeIn();
//             } else {
//                 $('#goto_top').fadeOut();
//             }
//         });

//         $('#goto_top a').click(function () {
//             $('body,html').animate({
//                 scrollTop: 0
//             }, 50);
//             return false;
//         });
//     });
// });
// $(document).ready(function () {
//     $("#yoyaku").hide();
//     $(function () {
//         $(window).scroll(function () {
//             if ($(this).scrollTop() > 100) {
//                 $('#yoyaku').fadeIn();
//             } else {
//                 $('#yoyaku').fadeOut();
//             }
//         });
//     });
// });

// SPメニュー
jQuery(document).ready(function($) {
    $('.menu-item-has-children > a').on('click', function(e) {
        console.log('click!!!')
        e.preventDefault();
        
        $(this).siblings('.sub-menu').slideToggle();
        $(this).parent().toggleClass('submenu-active');
    });
});