/*
 * cx-tracking.js
 * Copyright (C) 2019 Cxense ASA
*/

(function() {

  if(_isRobot()) {
    return;
  }

  /**
   *  clicked area/link tracking
   */
  var cx_clickedTracker = (function(){
    var _targetRegex = /^data-cx-/i;
    var _instance;
    var _intRegex;
    var _eventHandler;
    var _cpMaxLen = 256;
    function _init(eventHandler) {
      _eventHandler = eventHandler;
      _startTracking();
      _intRegex = new RegExp(location.origin);
      return true;
    }
    function _startTracking() {
      if (window.ontouchstart === null) {
        document.getElementsByTagName('body')[0].addEventListener('touchend', _onClickEvent, false);
      } else {
        document.getElementsByTagName('body')[0].addEventListener('mouseup', _onClickEvent, false);
      }
    }
    function _stopTracking() {
      if (window.ontouchstart === null) {
        document.getElementsByTagName('body')[0].removeEventListener('touchend', _onClickEvent, false);
      } else {
        document.getElementsByTagName('body')[0].removeEventListener('mouseup', _onClickEvent, false);
      }
    }
    function _setTarget(target) {
      if(target instanceof RegExp) {
        _targetRegex = target;
      }
    }
    function _isInternal(url) {
      return url.match(_intRegex) || url.charAt(0) === "/" || url.charAt(0) === ".";
    }
    function _createCustomSendEvent(prnd) {
      return function(type, customParameters, providedArgs, segmentIds) {
        customParameters = customParameters || {};
        var args = cX.library.combineArgs(cX.library.m_customEventAttributes || {}, providedArgs || {});
        var identities = args.identities || [];
        if (!cX.Array.some(identities, function(id) { return id.type === 'cx'; })) {
          identities.push({ id: cX.getUserId(), type: 'cx' });
        }
        var apiFormattedCustomParameters = [];
        cX.Object.forEach(customParameters, function(value, name) {
          apiFormattedCustomParameters.push({ group: name, item: value, type: typeof(value) === 'number' ? 'number' : 'string' });
        });
        var requestObject = {
          events: [{
            type: type,
            rnd: cX.library._randomString(),
            siteId: cX.library.m_siteId,
            prnd: prnd,
            userIds: identities,
            origin: args.origin,
            segmentIds: segmentIds,
            customParameters: apiFormattedCustomParameters
          }]};
        // console.log(requestObject);
        var url = 'https://comcluster.cxense.com/dmp/push?callback={'+'{callback}'+'}' +
          '&persisted=' + encodeURIComponent(args.persistedQueryId) +
          '&json=' + encodeURIComponent(cX.JSON.stringify(requestObject));
        cX.jsonpRequest(url, function() { if (args.callback) { args.callback(); } }, { synchronous: args.synchronous });
      };
    }
    function _sendClickedArea() {
      try {
        if (typeof localStorage === 'object' && typeof localStorage.getItem === 'function') {
          var keyName = "cx_clickedTracker";
          var clickedArea = JSON.parse(localStorage.getItem(keyName));
          if(clickedArea) {
            localStorage.removeItem(keyName);
            var lastClicked = clickedArea["time"] || 0;
            var now = Math.round(new Date().getTime() / 1000);
            var fromInternal = document.referrer === clickedArea["url"];
            if (isFinite(lastClicked) && lastClicked <= now && (lastClicked > now - 30 * 60) && fromInternal) {
              _eventHandler(_createCustomSendEvent(clickedArea.prnd), clickedArea["data"]);
            }
          }
        }
      } catch (e) { }
    }
    function _storeLocalStorage(data) {
      if (typeof localStorage === 'object' && typeof localStorage.setItem === 'function') {
        var now = Math.round(new Date().getTime() / 1000);
        localStorage.setItem("cx_clickedTracker", JSON.stringify({
          "time": now,
          "url": location.href,
          "prnd": cX.library.m_rnd,
          "data": data
        }));
      }
    }
    function _onClickEvent(event) {
      var ev = event || window.event;
      var href = {};
      var hrefTarget;
      if(ev) {
        var el = ev.target || ev.srcElement;
        for(var i = 0; (i < 20) && (el) && el.nodeName.toLowerCase() !== 'body'; i++) {
          if(el.nodeType === 1 && el.nodeName.toLowerCase() === "a") {
            hrefTarget = el.target || "_self";
            href["desturl"] = (el.href || "").slice(0,_cpMaxLen);
            href["text"] = (el.innerText || el.href || "").slice(0,_cpMaxLen).replace(/[\x00-\x1f\x7f]/g, '').replace(/\x20+/g, "\x20");
            if ("onclick" in el.attributes) {
              if (el.attributes.onclick.value.match(/phone-number-tap/)) {
                href["eventCategory"] = "smartphone";
                href["eventAction"] = "phone-number-tap";
                href["eventLabel"] = "main";
              }  else if (el.attributes.onclick.value.match(/weblink/) && el.attributes.onclick.value.match(/epark_takeout/)) {
                href["eventCategory"] = "weblink";
                href["eventAction"] = "tap";
                href["eventLabel"] = "epark_takeout";
              } else if (el.attributes.onclick.value.match(/weblink/) && el.attributes.onclick.value.match(/takeout/)) {
                href["eventCategory"] = "weblink";
                href["eventAction"] = "tap";
                href["eventLabel"] = "takeout";
              } else if (el.attributes.onclick.value.match(/weblink/) && el.attributes.onclick.value.match(/reserve/)) {
                href["eventCategory"] = "weblink";
                href["eventAction"] = "click";
                href["eventLabel"] = "reserve";
              }
            }
            if (href["desturl"].match(/^tel/) && href["eventLabel"] !== "main") {
              href["eventCategory"] = "smartphone";
              href["eventAction"] = "phone-number-tap";
              href["eventLabel"] = "GAä¦?ã¶&#65533;?â??Žˆ&#65533;?&#65533;&#22441;?ƒ???";
            } else if (href["text"].match(/â¸?äS?/) && href["eventLabel"] !== "reserve") {
              href["eventCategory"] = "weblink";
              href["eventAction"] = "click";
              href["eventLabel"] = "GAä¦?ã¶&#65533;?â?â¸?äS???ƒ?Šƒ?&#65533;?&#65533;????;
            }
          }
          el = el.parentNode;
        }
      }
      if(Object.keys(href).length > 0) {
        if(hrefTarget === "_blank") {
          _eventHandler(cX.sendEvent, href);
        }
        else {
          if("desturl" in href && _isInternal(href["desturl"])) {
            _storeLocalStorage(href);
          }
          else {
            _eventHandler(cX.sendEvent, href);
          }
        }
      }
      return true;
    }
    return {
      init: function(eventHandler) {
        if (!_instance) {
          _instance = _init(eventHandler);
          _sendClickedArea();
        }
        return _instance;
      },
      stop: function(eventHandler) {
        _stopTracking();
      },
      setTarget: function(target) {
        return _setTarget(target);
      }
    }
  })();

  function _isRobot() {
    var robot_strings = ["preview", "phantomjs", "spider", "crawl", "cxense", "slurp", "read ahead agent"];
    var re_bot = /\bbot|bot\b/;
    var ua = navigator.userAgent.toLowerCase();
    if(re_bot.test(ua)) {
      return true;
    } else {
      for(var i=0; i<robot_strings.length; i++) {
        if(ua.indexOf(robot_strings[i])!=-1) {
          return true;
        }
      }
    }
    return ua.indexOf("mozilla") == 0 && ua.indexOf(" ") == -1;
  }

  // console.log("cx-custom.js loaded!");
  var _cXcustom = function () { (window.cXcustom.q = window.cXcustom.q || []).push(arguments); _queueExecute(); };
  _cXcustom.q = window.cXcustom && window.cXcustom.q ? window.cXcustom.q : [];
  window.cXcustom = _cXcustom;

  _queueExecute();

  function _queueExecute() {
    while (window.cXcustom.q && window.cXcustom.q.length > 0) {
      var command = window.cXcustom.q.shift();
      try {
        if(command[0] === "clickedTracker") {
          cx_clickedTracker.init(command[1]);
        }
      } catch (e) { }
    }
  }
})();

var cX = cX || {}; cX.callQueue = cX.callQueue || [];
var cx_props = cx_props || {}; cx_props['k'] = [];
cX.callQueue.push(['setSiteId', '1140828937796857839']);
cxSendPV(null, true);
function cxSendPV(referrer, firstCall) {
  cxSendPV_({referrer: referrer, firstCall: firstCall});
}
function cxSendPV_(args) {
  cX.callQueue.push(['invoke', function() {
    var cpl = [];
    var sal = [];
    var cp = {}, sa = {};
    var cpMaxLen = 256;
    var cpKeyLen = 20;
    var now = new Date();
    if (!args.firstCall) {
      cX.initializePage();
    }
    try{
      var refhost = cX.library._findRealReferrer().split('/')[2];
      if(args.referrer){
        refhost = args.referrer.split('/')[2];
      }
      if(refhost && location.hostname !== refhost) {
        cp["referrer_host"] = sa["referrer_host_S"] = refhost.slice(0,cpMaxLen);
      }
    }catch(e){}
    var u = ["utm_source", "utm_medium", "utm_term", "utm_content", "utm_campaign"];
    if((typeof(sal) !== "undefined") && (Object.prototype.toString.call(sal) === "[object Array]")) {
      Array.prototype.push.apply(u, sal);
    }
    if(location.search) location.search.substring(1).split("&").forEach(function(k){
      try{
        var v = k.split("=");
        if(v[0].slice(0,3)==="cx_" && v[1]) {
          sa[v[0].replace(/^cx_/,"")+"_S"] = decodeURIComponent(v[1]).slice(0,cpMaxLen);
        } else if(u.indexOf(v[0].toLowerCase())!==-1 && v[1]) {
          cp[v[0].toLowerCase().slice(0,cpKeyLen)] = sa[v[0].toLowerCase()+"_S"] = decodeURIComponent(v[1]).slice(0,cpMaxLen);
        } else if((typeof(cpl) !== "undefined") && (Object.prototype.toString.call(cpl) === "[object Array]") && (cpl.indexOf(v[0].toLowerCase())!==-1 && v[1])) {
          cp[v[0].toLowerCase().slice(0,cpKeyLen)] = decodeURIComponent(v[1]).slice(0,cpMaxLen);
        }
      }catch(e){}
    });
    if(!cX.getUserId(false)) {
      cp["newuser"] = sa["newuser_S"] = "true";
    }
    else {
      try{
        var t = now.getTime() - parseInt(cX.library.m_atfr.match(/altm=(\d+)/)[1]);
        if (t >= 1000*60*30) {
          cX.stopAllSessionAnnotations();
          var da = Math.floor(t/(1000*60*60*24));
          if(da < 1) {
            cp["elapsed"] = sa["elapsed_S"] = "\u0031\u65E5\u4EE5\u5185";
          } else if(da < 7) {
            cp["elapsed"] = sa["elapsed_S"] = String(da)+"\u65E5\u3076\u308A";
          } else if(da < 31) {
            cp["elapsed"] = sa["elapsed_S"] = String(Math.floor(da/7))+"\u9031\u9593\u3076\u308A";
          } else if(da < 365) {
            cp["elapsed"] = sa["elapsed_S"] = String(Math.floor(da/31))+"\u30F6\u6708\u3076\u308A";
          } else {
            cp["elapsed"] = sa["elapsed_S"] = "1\u5E74\u4EE5\u4E0A";
          }
        }
      } catch(e) {}
    }
    cp["hour"] = now.getHours();
    cp["wday"] = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][now.getDay()];
    if(document.referrer.match(/cdn\.cxpublic\.com\/generic_v[0-9]+\.html/)){
      sa["cx_source_S"] = "cxrecs";
    }
    if(Object.keys(cp).length>0) {
      cX.setCustomParameters(cp);
    }
    if(Object.keys(sa).length>0) {
      cX.startSessionAnnotation(sa);
    }
    try {
      "newuser_S" in cX.library._getSessionAnnotations() && cx_props['k'].push("newuser");
    } catch(e) {}
  }]);
  cX.callQueue.push(['sendPageViewEvent', {referrer: args.referrer}]);
}

(function(d,s,e,t){e=d.createElement(s);e.type='text/java'+s;e.async='async';
  e.src='http'+('https:'===location.protocol?'s://s':'://')+'cdn.cxense.com/cx.js';
  t=d.getElementsByTagName(s)[0];t.parentNode.insertBefore(e,t);})(document,'script');

window.cXcustom = window.cXcustom || function () {
  (window.cXcustom.q = window.cXcustom.q || []).push(arguments)
};
cX.callQueue.push(['invoke', function () {
  var cx_dmp_params = {origin: "csc-web", persistedQueryId: "1613a9197538de162c71ddab2b2015342fe65a9a"};
  cXcustom("clickedTracker", function (func, obj) {
    func("clicked", obj, cx_dmp_params)
  });
}]);