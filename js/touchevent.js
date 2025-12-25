jQuery(function($){
	$(function () {
		var before = $(window).scrollTop();
		var listNavWrap = $('.list-global-nav');
		var listNavWrapInner = $('.list-global-nav ul');
	
		$(window).scroll(function () {
			var after = $(window).scrollTop();
			if (before > after) {
				$(window).on("scroll touchmove", function () {
					$('.changetxt').text("荳翫せ繧ｯ繝ｭ繝ｼ繝ｫ");
					listNavWrap.stop();
					listNavWrapInner.stop();
					listNavWrapInner.css({ position: "fixed", bottom: 0 });
					listNavWrap.animate({ 'bottom': '0' }, 0);
				});
			}
			
			else if (before < after) {
				
				var timer = false;
				$(window).on("scroll touchmove", function () {
					
					if (timer !== false) {
						clearTimeout(timer);
					}
				
					listNavWrap.stop();
	
					
					listNavWrapInner.css({ position: "absolute", bottom: '0px' });
					listNavWrap.animate({ 'bottom': '-125px' }, 500);
	
					timer = setTimeout(function () {
						listNavWrap.stop();
						listNavWrap.animate({ 'bottom': '0px' }, 1000);
					}, 1000);
					$('.changetxt').text("荳九せ繧ｯ繝ｭ繝ｼ繝ｫ");
	
				});
			}
			before = after;
		});
	});
});