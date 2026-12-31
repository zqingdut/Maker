(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-bg1zI4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bg1zI4/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = /* @__PURE__ */ new Map();
    lastPlayed = /* @__PURE__ */ new Map();
    muted = false;
    unlocked = false;
    bgmPlaying = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_wilderness.mp3"],
        loop: true,
        volume: 0.36,
        preload: true
      });
      const sfxSpecs = [
        ["shoot", "assets/audio/sfx_shoot.wav", 0.35],
        ["axe", "assets/audio/sfx_axe.wav", 0.38],
        ["fire", "assets/audio/sfx_fire.wav", 0.4],
        ["water_bolt", "assets/audio/sfx_water_bolt.wav", 0.32],
        ["hit", "assets/audio/sfx_hit.wav", 0.3],
        ["gem", "assets/audio/sfx_gem.wav", 0.28],
        ["coin", "assets/audio/sfx_coin.wav", 0.34],
        ["levelup", "assets/audio/sfx_levelup.wav", 0.55],
        ["boss", "assets/audio/sfx_boss.wav", 0.55],
        ["hurt", "assets/audio/sfx_hurt.wav", 0.5],
        ["gameover", "assets/audio/sfx_gameover.wav", 0.52],
        ["click", "assets/audio/sfx_click.wav", 0.35]
      ];
      for (const [name, src, volume] of sfxSpecs) {
        this.sfx.set(
          name,
          new import_howler.Howl({
            src: [src],
            volume,
            preload: true
          })
        );
      }
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      try {
        const ctx = import_howler.Howler.ctx;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (this.bgm && !this.bgmPlaying) {
        this.bgmPlaying = true;
        if (!this.bgm.playing()) {
          this.bgm.play();
        }
      }
    }
    playSfx(name, minIntervalMs = 45) {
      if (!this.unlocked || this.muted) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(name) ?? 0;
      if (now - prev < minIntervalMs) return;
      this.lastPlayed.set(name, now);
      const sound = this.sfx.get(name);
      if (sound) {
        sound.play();
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    setBgmDuck(ducked) {
      if (this.bgm) {
        this.bgm.volume(ducked ? 0.16 : 0.36);
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var HIGH_SCORE_KEY = "wilderness_pixel_rush_high_score";
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalSafe(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
      }
    } catch {
    }
    const mem = memoryFallback.get(key);
    if (mem !== void 0) {
      const parsed = Number(mem);
      return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
    }
    return 0;
  }
  function writeLocalSafe(key, value) {
    const str = String(Math.floor(Math.max(0, value)));
    memoryFallback.set(key, str);
    try {
      window.localStorage.setItem(key, str);
    } catch {
    }
  }
  async function loadHighScore() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise(
          (resolve) => setTimeout(() => resolve(null), 600)
        );
        const val = await Promise.race([
          storage.get(HIGH_SCORE_KEY, 0),
          timeout
        ]);
        if (typeof val === "number" && Number.isFinite(val) && val >= 0) {
          return Math.floor(val);
        }
      } catch {
      }
    }
    return readLocalSafe(HIGH_SCORE_KEY);
  }
  async function saveHighScore(score) {
    const clean = Math.floor(Math.max(0, score));
    writeLocalSafe(HIGH_SCORE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(HIGH_SCORE_KEY, clean);
      } catch {
      }
    }
  }
  function pollHardwareGamepad() {
    const res = { x: 0, y: 0, actionPressed: false };
    if (typeof navigator === "undefined" || !navigator.getGamepads) return res;
    try {
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad || !pad.connected) continue;
        const ax = pad.axes[0] ?? 0;
        const ay = pad.axes[1] ?? 0;
        if (Math.abs(ax) > 0.2) res.x = ax;
        if (Math.abs(ay) > 0.2) res.y = ay;
        if (pad.buttons[14]?.pressed) res.x = -1;
        if (pad.buttons[15]?.pressed) res.x = 1;
        if (pad.buttons[12]?.pressed) res.y = -1;
        if (pad.buttons[13]?.pressed) res.y = 1;
        if (pad.buttons[0]?.pressed || pad.buttons[9]?.pressed) {
          res.actionPressed = true;
        }
        break;
      }
    } catch {
    }
    return res;
  }

  // src/spatialGrid.ts
  var SpatialGrid = class {
    cellSize;
    invCellSize;
    cols;
    cellHead;
    next;
    constructor(worldSize, cellSize, maxItems) {
      this.cellSize = cellSize;
      this.invCellSize = 1 / cellSize;
      this.cols = Math.ceil(worldSize / cellSize);
      this.cellHead = new Int32Array(this.cols * this.cols);
      this.next = new Int32Array(maxItems);
      this.cellHead.fill(-1);
      this.next.fill(-1);
    }
    clear() {
      this.cellHead.fill(-1);
    }
    ensureCapacity(count) {
      if (count > this.next.length) {
        this.next = new Int32Array(Math.max(count, this.next.length * 2));
      }
    }
    insert(index, x, y) {
      const cx = Math.max(0, Math.min(this.cols - 1, x * this.invCellSize | 0));
      const cy = Math.max(0, Math.min(this.cols - 1, y * this.invCellSize | 0));
      const cell = cy * this.cols + cx;
      this.next[index] = this.cellHead[cell];
      this.cellHead[cell] = index;
    }
    cellCoord(v) {
      return Math.max(0, Math.min(this.cols - 1, v * this.invCellSize | 0));
    }
  };

  // src/terrain.ts
  var WORLD_SIZE = 4800;
  var WORLD_CENTER = WORLD_SIZE / 2;
  var TILE_SIZE = 64;
  var GRID_COLS = WORLD_SIZE / TILE_SIZE;
  var WildernessTerrain = class {
    grid;
    bridgeOrientation;
    // 0 = ns, 1 = ew
    constructor() {
      this.grid = new Uint8Array(GRID_COLS * GRID_COLS);
      this.bridgeOrientation = new Uint8Array(GRID_COLS * GRID_COLS);
      this.generateDeterministicMap();
    }
    idx(tx, ty) {
      return ty * GRID_COLS + tx;
    }
    generateDeterministicMap() {
      const roadMask = new Uint8Array(GRID_COLS * GRID_COLS);
      const roadDirMask = new Uint8Array(GRID_COLS * GRID_COLS);
      const waterMask = new Uint8Array(GRID_COLS * GRID_COLS);
      for (let ty = 0; ty < GRID_COLS; ty++) {
        for (let tx = 0; tx < GRID_COLS; tx++) {
          let isWater = false;
          const northRiverY = 31.3 + Math.sin(tx * 0.14 - 0.5) * 1.7 + Math.cos(tx * 0.07) * 0.7;
          const northHalfW = 1.55 + Math.sin(tx * 0.22) * 0.25;
          if (Math.abs(ty - northRiverY) <= northHalfW) {
            isWater = true;
          }
          const southRiverY = 50.2 + Math.cos(tx * 0.12 + 0.4) * 2.1;
          const southHalfW = 1.55 + Math.cos(tx * 0.19) * 0.25;
          if (Math.abs(ty - southRiverY) <= southHalfW) {
            isWater = true;
          }
          const eastRiverX = 46.5 + Math.sin(ty * 0.13) * 1.9;
          const eastHalfW = 1.55 + Math.sin(ty * 0.21) * 0.25;
          if (Math.abs(tx - eastRiverX) <= eastHalfW) {
            isWater = true;
          }
          const dxW = (tx - 23) / 4.4;
          const dyW = (ty - 36.5) / 3.8;
          const angleW = Math.atan2(dyW, dxW);
          if (dxW * dxW + dyW * dyW <= 1 + 0.14 * Math.cos(angleW * 2)) {
            isWater = true;
          }
          const dxNW = (tx - 15.5) / 3.6;
          const dyNW = (ty - 16.5) / 3.2;
          if (dxNW * dxNW + dyNW * dyNW <= 1) {
            isWater = true;
          }
          const dxSE = (tx - 60.5) / 3.8;
          const dySE = (ty - 60.5) / 3.5;
          if (dxSE * dxSE + dySE * dySE <= 1) {
            isWater = true;
          }
          if (isWater) {
            waterMask[this.idx(tx, ty)] = 1;
          }
        }
      }
      for (let ty = 34; ty <= 40; ty++) {
        for (let tx = 34; tx <= 40; tx++) {
          const d = Math.hypot(tx - 37, ty - 37);
          if (d <= 3.1) {
            waterMask[this.idx(tx, ty)] = 0;
          }
        }
      }
      const markRoad = (tx, ty, dirBit) => {
        if (tx < 1 || tx >= GRID_COLS - 1 || ty < 1 || ty >= GRID_COLS - 1) return;
        const i = this.idx(tx, ty);
        roadMask[i] = 1;
        roadDirMask[i] |= dirBit;
      };
      for (let ty = 3; ty < GRID_COLS - 3; ty++) {
        markRoad(36, ty, 1);
        markRoad(37, ty, 1);
      }
      for (let tx = 3; tx < GRID_COLS - 3; tx++) {
        markRoad(tx, 36, 2);
        markRoad(tx, 37, 2);
      }
      for (let ty = 8; ty <= 66; ty++) {
        markRoad(16, ty, 1);
        markRoad(17, ty, 1);
      }
      for (let ty = 8; ty <= 66; ty++) {
        markRoad(59, ty, 1);
        markRoad(60, ty, 1);
      }
      for (let tx = 8; tx <= 66; tx++) {
        markRoad(tx, 17, 2);
        markRoad(tx, 18, 2);
      }
      for (let tx = 8; tx <= 66; tx++) {
        markRoad(tx, 58, 2);
        markRoad(tx, 59, 2);
      }
      for (let ty = 0; ty < GRID_COLS; ty++) {
        for (let tx = 0; tx < GRID_COLS; tx++) {
          const i = this.idx(tx, ty);
          if (waterMask[i] && roadMask[i]) {
            this.grid[i] = 3 /* BRIDGE */;
            const dir = roadDirMask[i];
            this.bridgeOrientation[i] = dir === 2 ? 1 : 0;
          } else if (waterMask[i]) {
            this.grid[i] = 2 /* WATER */;
          } else if (roadMask[i]) {
            this.grid[i] = 1 /* ROAD */;
          } else {
            this.grid[i] = 0 /* LAND */;
          }
        }
      }
      for (let ty = 1; ty < GRID_COLS - 1; ty++) {
        for (let tx = 1; tx < GRID_COLS - 1; tx++) {
          const i = this.idx(tx, ty);
          if (this.grid[i] === 3 /* BRIDGE */) {
            const isEW = this.bridgeOrientation[i] === 1;
            if (isEW) {
              if (this.grid[this.idx(tx, ty - 1)] === 0 /* LAND */) {
              }
            } else {
              if (this.grid[this.idx(tx - 1, ty)] === 0 /* LAND */) {
              }
            }
          }
        }
      }
    }
    getTile(tx, ty) {
      if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_COLS) {
        return 0 /* LAND */;
      }
      return this.grid[ty * GRID_COLS + tx];
    }
    getBridgeOrientation(tx, ty) {
      if (tx < 0 || tx >= GRID_COLS || ty < 0 || ty >= GRID_COLS) return "ns";
      return this.bridgeOrientation[ty * GRID_COLS + tx] === 1 ? "ew" : "ns";
    }
    getTerrainAt(wx, wy) {
      const tx = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wx / TILE_SIZE)));
      const ty = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wy / TILE_SIZE)));
      return this.grid[ty * GRID_COLS + tx];
    }
    isWaterAt(wx, wy) {
      return this.getTerrainAt(wx, wy) === 2 /* WATER */;
    }
    isRoadOrBridgeAt(wx, wy) {
      const t = this.getTerrainAt(wx, wy);
      return t === 1 /* ROAD */ || t === 3 /* BRIDGE */;
    }
    /**
     * Resolves circle collision against either WATER tiles (stayInWater=false, for player & ground enemies)
     * or non-WATER tiles (stayInWater=true, for aquatic water-dwelling enemies).
     */
    resolveTerrainCollision(pos, radius, stayInWater) {
      const minTx = Math.max(0, Math.floor((pos.x - radius) / TILE_SIZE));
      const maxTx = Math.min(GRID_COLS - 1, Math.floor((pos.x + radius) / TILE_SIZE));
      const minTy = Math.max(0, Math.floor((pos.y - radius) / TILE_SIZE));
      const maxTy = Math.min(GRID_COLS - 1, Math.floor((pos.y + radius) / TILE_SIZE));
      const rSq = radius * radius;
      for (let ty = minTy; ty <= maxTy; ty++) {
        const y0 = ty * TILE_SIZE;
        const y1 = y0 + TILE_SIZE;
        const rowOff = ty * GRID_COLS;
        for (let tx = minTx; tx <= maxTx; tx++) {
          const tile = this.grid[rowOff + tx];
          const isBlocked = stayInWater ? tile !== 2 /* WATER */ : tile === 2 /* WATER */;
          if (!isBlocked) continue;
          const x0 = tx * TILE_SIZE;
          const x1 = x0 + TILE_SIZE;
          const closestX = pos.x < x0 ? x0 : pos.x > x1 ? x1 : pos.x;
          const closestY = pos.y < y0 ? y0 : pos.y > y1 ? y1 : pos.y;
          const dx = pos.x - closestX;
          const dy = pos.y - closestY;
          const d2 = dx * dx + dy * dy;
          if (d2 < rSq) {
            if (d2 > 1e-4) {
              const d = Math.sqrt(d2);
              const push = radius - d;
              pos.x += dx / d * push;
              pos.y += dy / d * push;
            } else {
              const leftPen = pos.x - x0;
              const rightPen = x1 - pos.x;
              const topPen = pos.y - y0;
              const bottomPen = y1 - pos.y;
              const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
              if (minPen === leftPen) pos.x = x0 - radius;
              else if (minPen === rightPen) pos.x = x1 + radius;
              else if (minPen === topPen) pos.y = y0 - radius;
              else pos.y = y1 + radius;
            }
          }
        }
      }
    }
    /**
     * Finds a water tile center within [minDist, maxDist] of (px, py) for spawning water monsters.
     */
    findWaterSpawnNear(px, py, minDist, maxDist) {
      const pcx = Math.floor(px / TILE_SIZE);
      const pcy = Math.floor(py / TILE_SIZE);
      const tileRadius = Math.ceil(maxDist / TILE_SIZE);
      const minTx = Math.max(2, pcx - tileRadius);
      const maxTx = Math.min(GRID_COLS - 3, pcx + tileRadius);
      const minTy = Math.max(2, pcy - tileRadius);
      const maxTy = Math.min(GRID_COLS - 3, pcy + tileRadius);
      const minD2 = minDist * minDist;
      const maxD2 = maxDist * maxDist;
      let chosenX = 0;
      let chosenY = 0;
      let matchCount = 0;
      for (let ty = minTy; ty <= maxTy; ty++) {
        const wy = ty * TILE_SIZE + TILE_SIZE * 0.5;
        const dy = wy - py;
        const dy2 = dy * dy;
        if (dy2 > maxD2) continue;
        for (let tx = minTx; tx <= maxTx; tx++) {
          if (this.grid[ty * GRID_COLS + tx] !== 2 /* WATER */) continue;
          let waterNeighbors = 0;
          if (this.grid[ty * GRID_COLS + tx - 1] === 2 /* WATER */) waterNeighbors++;
          if (this.grid[ty * GRID_COLS + tx + 1] === 2 /* WATER */) waterNeighbors++;
          if (this.grid[(ty - 1) * GRID_COLS + tx] === 2 /* WATER */) waterNeighbors++;
          if (this.grid[(ty + 1) * GRID_COLS + tx] === 2 /* WATER */) waterNeighbors++;
          if (waterNeighbors < 2) continue;
          const wx = tx * TILE_SIZE + TILE_SIZE * 0.5;
          const dx = wx - px;
          const d2 = dx * dx + dy2;
          if (d2 < minD2 || d2 > maxD2) continue;
          matchCount++;
          if (Math.random() * matchCount < 1) {
            chosenX = wx;
            chosenY = wy;
          }
        }
      }
      return matchCount > 0 ? { x: chosenX, y: chosenY } : null;
    }
    /**
     * Finds the nearest walkable non-water tile center to (wx, wy), used to gently wash water drops toward shore.
     */
    findNearestShore(wx, wy, maxTileRadius = 6) {
      const cx = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wx / TILE_SIZE)));
      const cy = Math.max(0, Math.min(GRID_COLS - 1, Math.floor(wy / TILE_SIZE)));
      let bestX = 0;
      let bestY = 0;
      let bestD2 = Infinity;
      const minTx = Math.max(1, cx - maxTileRadius);
      const maxTx = Math.min(GRID_COLS - 2, cx + maxTileRadius);
      const minTy = Math.max(1, cy - maxTileRadius);
      const maxTy = Math.min(GRID_COLS - 2, cy + maxTileRadius);
      for (let ty = minTy; ty <= maxTy; ty++) {
        const ly = ty * TILE_SIZE + TILE_SIZE * 0.5;
        const dy = ly - wy;
        for (let tx = minTx; tx <= maxTx; tx++) {
          if (this.grid[ty * GRID_COLS + tx] === 2 /* WATER */) continue;
          const lx = tx * TILE_SIZE + TILE_SIZE * 0.5;
          const dx = lx - wx;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) {
            bestD2 = d2;
            bestX = lx;
            bestY = ly;
          }
        }
      }
      return bestD2 < Infinity ? { x: bestX, y: bestY } : null;
    }
  };

  // src/terrainRenderer.ts
  var CHUNK_TILES = 15;
  var CHUNK_GRID = GRID_COLS / CHUNK_TILES;
  var TEXEL_PER_TILE = 32;
  var CHUNK_PX = CHUNK_TILES * TEXEL_PER_TILE;
  var CHUNK_WORLD = CHUNK_TILES * TILE_SIZE;
  var TerrainRenderer = class {
    constructor(scene, terrain) {
      this.scene = scene;
      this.terrain = terrain;
    }
    scene;
    terrain;
    waterTile;
    chunkImages = [];
    lastCamMinCx = -1;
    lastCamMaxCx = -1;
    lastCamMinCy = -1;
    lastCamMaxCy = -1;
    create() {
      this.waterTile = this.scene.add.tileSprite(
        WORLD_CENTER,
        WORLD_CENTER,
        WORLD_SIZE,
        WORLD_SIZE,
        "water_tile"
      );
      this.waterTile.setDepth(0);
      this.waterTile.setTileScale(0.35, 0.35);
      this.chunkImages = [];
      this.lastCamMinCx = -1;
      this.lastCamMaxCx = -1;
      this.lastCamMinCy = -1;
      this.lastCamMaxCy = -1;
      const needsBake = !this.scene.textures.exists("terrain_chunk_0_0");
      let groundImg = null;
      let roadImg = null;
      let bridgeImg = null;
      if (needsBake) {
        groundImg = this.scene.textures.get("ground_tile").getSourceImage();
        roadImg = this.scene.textures.get("road_tile").getSourceImage();
        bridgeImg = this.scene.textures.get("bridge_sprite").getSourceImage();
      }
      for (let cy = 0; cy < CHUNK_GRID; cy++) {
        for (let cx = 0; cx < CHUNK_GRID; cx++) {
          const key = `terrain_chunk_${cx}_${cy}`;
          if (!this.scene.textures.exists(key) && groundImg && roadImg && bridgeImg) {
            this.bakeChunkTexture(key, cx, cy, groundImg, roadImg, bridgeImg);
          }
          const img = this.scene.add.image(
            cx * CHUNK_WORLD,
            cy * CHUNK_WORLD,
            key
          );
          img.setOrigin(0, 0);
          img.setScale(2);
          img.setDepth(1);
          this.chunkImages.push(img);
        }
      }
      this.update(0.016);
    }
    update(dt) {
      if (this.waterTile) {
        this.waterTile.tilePositionX += 16 * dt;
        this.waterTile.tilePositionY += 6 * dt;
      }
      const cam = this.scene.cameras.main;
      const minCx = Math.max(0, Math.floor((cam.scrollX - 64) / CHUNK_WORLD));
      const maxCx = Math.min(CHUNK_GRID - 1, Math.floor((cam.scrollX + cam.width + 64) / CHUNK_WORLD));
      const minCy = Math.max(0, Math.floor((cam.scrollY - 64) / CHUNK_WORLD));
      const maxCy = Math.min(CHUNK_GRID - 1, Math.floor((cam.scrollY + cam.height + 64) / CHUNK_WORLD));
      if (minCx !== this.lastCamMinCx || maxCx !== this.lastCamMaxCx || minCy !== this.lastCamMinCy || maxCy !== this.lastCamMaxCy) {
        this.lastCamMinCx = minCx;
        this.lastCamMaxCx = maxCx;
        this.lastCamMinCy = minCy;
        this.lastCamMaxCy = maxCy;
        for (let cy = 0; cy < CHUNK_GRID; cy++) {
          for (let cx = 0; cx < CHUNK_GRID; cx++) {
            const vis = cx >= minCx && cx <= maxCx && cy >= minCy && cy <= maxCy;
            this.chunkImages[cy * CHUNK_GRID + cx].setVisible(vis);
          }
        }
      }
    }
    hash2d(x, y) {
      let h = x * 374761393 + y * 668265263 ^ 1542469173;
      h = (h ^ h >> 13) * 1274126177;
      return ((h ^ h >> 16) >>> 0) / 4294967296;
    }
    bakeChunkTexture(key, chunkX, chunkY, groundImg, roadImg, bridgeImg) {
      const tex = this.scene.textures.createCanvas(key, CHUNK_PX, CHUNK_PX);
      if (!tex) return;
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const startTx = chunkX * CHUNK_TILES;
      const startTy = chunkY * CHUNK_TILES;
      const groundTileDrawSize = 240;
      for (let py = 0; py < CHUNK_PX; py += groundTileDrawSize) {
        for (let px = 0; px < CHUNK_PX; px += groundTileDrawSize) {
          ctx.drawImage(groundImg, px, py, groundTileDrawSize, groundTileDrawSize);
        }
      }
      const roadDrawSize = 160;
      ctx.save();
      ctx.beginPath();
      for (let ly = 0; ly < CHUNK_TILES; ly++) {
        const ty = startTy + ly;
        for (let lx = 0; lx < CHUNK_TILES; lx++) {
          const tx = startTx + lx;
          const t = this.terrain.getTile(tx, ty);
          if (t !== 1 /* ROAD */) continue;
          const px = lx * TEXEL_PER_TILE;
          const py = ly * TEXEL_PER_TILE;
          ctx.rect(px, py, TEXEL_PER_TILE, TEXEL_PER_TILE);
          const nTop = this.terrain.getTile(tx, ty - 1) === 0 /* LAND */;
          const nBot = this.terrain.getTile(tx, ty + 1) === 0 /* LAND */;
          const nLeft = this.terrain.getTile(tx - 1, ty) === 0 /* LAND */;
          const nRight = this.terrain.getTile(tx + 1, ty) === 0 /* LAND */;
          if (nTop) {
            for (let sx = 0; sx < TEXEL_PER_TILE; sx += 4) {
              if (this.hash2d(tx * 11 + sx, ty * 7) > 0.35) ctx.rect(px + sx, py - 2, 4, 2);
            }
          }
          if (nBot) {
            for (let sx = 0; sx < TEXEL_PER_TILE; sx += 4) {
              if (this.hash2d(tx * 13 + sx, ty * 9) > 0.35) ctx.rect(px + sx, py + TEXEL_PER_TILE, 4, 2);
            }
          }
          if (nLeft) {
            for (let sy = 0; sy < TEXEL_PER_TILE; sy += 4) {
              if (this.hash2d(tx * 17, ty * 19 + sy) > 0.35) ctx.rect(px - 2, py + sy, 2, 4);
            }
          }
          if (nRight) {
            for (let sy = 0; sy < TEXEL_PER_TILE; sy += 4) {
              if (this.hash2d(tx * 23, ty * 29 + sy) > 0.35) ctx.rect(px + TEXEL_PER_TILE, py + sy, 2, 4);
            }
          }
        }
      }
      ctx.clip();
      for (let py = 0; py < CHUNK_PX; py += roadDrawSize) {
        for (let px = 0; px < CHUNK_PX; px += roadDrawSize) {
          ctx.drawImage(roadImg, px, py, roadDrawSize, roadDrawSize);
        }
      }
      ctx.restore();
      ctx.fillStyle = "rgba(42, 28, 16, 0.42)";
      for (let ly = 0; ly < CHUNK_TILES; ly++) {
        const ty = startTy + ly;
        for (let lx = 0; lx < CHUNK_TILES; lx++) {
          const tx = startTx + lx;
          if (this.terrain.getTile(tx, ty) !== 1 /* ROAD */) continue;
          const px = lx * TEXEL_PER_TILE;
          const py = ly * TEXEL_PER_TILE;
          if (this.terrain.getTile(tx, ty - 1) === 0 /* LAND */) ctx.fillRect(px, py, TEXEL_PER_TILE, 2);
          if (this.terrain.getTile(tx, ty + 1) === 0 /* LAND */) ctx.fillRect(px, py + TEXEL_PER_TILE - 2, TEXEL_PER_TILE, 2);
          if (this.terrain.getTile(tx - 1, ty) === 0 /* LAND */) ctx.fillRect(px, py, 2, TEXEL_PER_TILE);
          if (this.terrain.getTile(tx + 1, ty) === 0 /* LAND */) ctx.fillRect(px + TEXEL_PER_TILE - 2, py, 2, TEXEL_PER_TILE);
        }
      }
      for (let ly = 0; ly < CHUNK_TILES; ly++) {
        const ty = startTy + ly;
        for (let lx = 0; lx < CHUNK_TILES; lx++) {
          const tx = startTx + lx;
          const t = this.terrain.getTile(tx, ty);
          if (t === 2 /* WATER */ || t === 3 /* BRIDGE */) {
            ctx.clearRect(lx * TEXEL_PER_TILE, ly * TEXEL_PER_TILE, TEXEL_PER_TILE, TEXEL_PER_TILE);
          }
        }
      }
      const isDryLand = (tx, ty) => {
        const t = this.terrain.getTile(tx, ty);
        return t === 0 /* LAND */ || t === 1 /* ROAD */;
      };
      for (let ly = 0; ly < CHUNK_TILES; ly++) {
        const ty = startTy + ly;
        for (let lx = 0; lx < CHUNK_TILES; lx++) {
          const tx = startTx + lx;
          const t = this.terrain.getTile(tx, ty);
          const px = lx * TEXEL_PER_TILE;
          const py = ly * TEXEL_PER_TILE;
          if (isDryLand(tx, ty)) {
            const wN = this.terrain.getTile(tx, ty - 1) === 2 /* WATER */;
            const wS = this.terrain.getTile(tx, ty + 1) === 2 /* WATER */;
            const wW = this.terrain.getTile(tx - 1, ty) === 2 /* WATER */;
            const wE = this.terrain.getTile(tx + 1, ty) === 2 /* WATER */;
            if (wN && wW) ctx.clearRect(px, py, 6, 6);
            if (wN && wE) ctx.clearRect(px + TEXEL_PER_TILE - 6, py, 6, 6);
            if (wS && wW) ctx.clearRect(px, py + TEXEL_PER_TILE - 6, 6, 6);
            if (wS && wE) ctx.clearRect(px + TEXEL_PER_TILE - 6, py + TEXEL_PER_TILE - 6, 6, 6);
            ctx.fillStyle = "#3b2e1b";
            if (wN) ctx.fillRect(px, py, TEXEL_PER_TILE, 3);
            if (wS) ctx.fillRect(px, py + TEXEL_PER_TILE - 3, TEXEL_PER_TILE, 3);
            if (wW) ctx.fillRect(px, py, 3, TEXEL_PER_TILE);
            if (wE) ctx.fillRect(px + TEXEL_PER_TILE - 3, py, 3, TEXEL_PER_TILE);
            ctx.fillStyle = "#5c4b2c";
            if (wN) ctx.fillRect(px, py + 3, TEXEL_PER_TILE, 2);
            if (wS) ctx.fillRect(px, py + TEXEL_PER_TILE - 5, TEXEL_PER_TILE, 2);
            if (wW) ctx.fillRect(px + 3, py, 2, TEXEL_PER_TILE);
            if (wE) ctx.fillRect(px + TEXEL_PER_TILE - 5, py, 2, TEXEL_PER_TILE);
            if (wN && wW) {
              ctx.clearRect(px, py, 4, 4);
              ctx.fillStyle = "#3b2e1b";
              ctx.fillRect(px + 4, py, 3, 3);
              ctx.fillRect(px, py + 4, 3, 3);
              ctx.fillRect(px + 2, py + 2, 4, 4);
            }
            if (wN && wE) {
              ctx.clearRect(px + TEXEL_PER_TILE - 4, py, 4, 4);
              ctx.fillStyle = "#3b2e1b";
              ctx.fillRect(px + TEXEL_PER_TILE - 7, py, 3, 3);
              ctx.fillRect(px + TEXEL_PER_TILE - 3, py + 4, 3, 3);
              ctx.fillRect(px + TEXEL_PER_TILE - 6, py + 2, 4, 4);
            }
            if (wS && wW) {
              ctx.clearRect(px, py + TEXEL_PER_TILE - 4, 4, 4);
              ctx.fillStyle = "#3b2e1b";
              ctx.fillRect(px + 4, py + TEXEL_PER_TILE - 3, 3, 3);
              ctx.fillRect(px, py + TEXEL_PER_TILE - 7, 3, 3);
              ctx.fillRect(px + 2, py + TEXEL_PER_TILE - 6, 4, 4);
            }
            if (wS && wE) {
              ctx.clearRect(px + TEXEL_PER_TILE - 4, py + TEXEL_PER_TILE - 4, 4, 4);
              ctx.fillStyle = "#3b2e1b";
              ctx.fillRect(px + TEXEL_PER_TILE - 7, py + TEXEL_PER_TILE - 3, 3, 3);
              ctx.fillRect(px + TEXEL_PER_TILE - 3, py + TEXEL_PER_TILE - 7, 3, 3);
              ctx.fillRect(px + TEXEL_PER_TILE - 6, py + TEXEL_PER_TILE - 6, 4, 4);
            }
          } else if (t === 2 /* WATER */) {
            const lN = isDryLand(tx, ty - 1);
            const lS = isDryLand(tx, ty + 1);
            const lW = isDryLand(tx - 1, ty);
            const lE = isDryLand(tx + 1, ty);
            ctx.fillStyle = "rgba(142, 232, 245, 0.48)";
            if (lN) ctx.fillRect(px, py, TEXEL_PER_TILE, 2);
            if (lS) ctx.fillRect(px, py + TEXEL_PER_TILE - 2, TEXEL_PER_TILE, 2);
            if (lW) ctx.fillRect(px, py, 2, TEXEL_PER_TILE);
            if (lE) ctx.fillRect(px + TEXEL_PER_TILE - 2, py, 2, TEXEL_PER_TILE);
            ctx.fillStyle = "rgba(11, 45, 66, 0.32)";
            if (lN) ctx.fillRect(px, py + 2, TEXEL_PER_TILE, 2);
            if (lW) ctx.fillRect(px + 2, py, 2, TEXEL_PER_TILE);
          }
        }
      }
      const srcX = 34;
      const srcY = 4;
      const srcW = 187;
      const srcH = 247;
      for (let ly = -1; ly <= CHUNK_TILES; ly++) {
        const ty = startTy + ly;
        for (let lx = -1; lx <= CHUNK_TILES; lx++) {
          const tx = startTx + lx;
          if (this.terrain.getTile(tx, ty) !== 3 /* BRIDGE */) continue;
          const orient = this.terrain.getBridgeOrientation(tx, ty);
          if (orient === "ns") {
            const leftIsBridge = this.terrain.getTile(tx - 1, ty) === 3 /* BRIDGE */ && this.terrain.getBridgeOrientation(tx - 1, ty) === "ns";
            if (leftIsBridge) continue;
            const rightIsBridge = this.terrain.getTile(tx + 1, ty) === 3 /* BRIDGE */ && this.terrain.getBridgeOrientation(tx + 1, ty) === "ns";
            const spanTiles = rightIsBridge ? 2 : 1;
            const px = lx * TEXEL_PER_TILE - 2;
            const py = ly * TEXEL_PER_TILE;
            const dw = spanTiles * TEXEL_PER_TILE + 4;
            const dh = TEXEL_PER_TILE + 1;
            ctx.fillStyle = "rgba(5, 18, 28, 0.42)";
            ctx.fillRect(px + 2, py + 3, dw, dh);
            ctx.drawImage(bridgeImg, srcX, srcY, srcW, srcH, px, py, dw, dh);
          } else {
            const topIsBridge = this.terrain.getTile(tx, ty - 1) === 3 /* BRIDGE */ && this.terrain.getBridgeOrientation(tx, ty - 1) === "ew";
            if (topIsBridge) continue;
            const botIsBridge = this.terrain.getTile(tx, ty + 1) === 3 /* BRIDGE */ && this.terrain.getBridgeOrientation(tx, ty + 1) === "ew";
            const spanTiles = botIsBridge ? 2 : 1;
            const px = lx * TEXEL_PER_TILE;
            const py = ly * TEXEL_PER_TILE - 2;
            const dw = TEXEL_PER_TILE + 1;
            const dh = spanTiles * TEXEL_PER_TILE + 4;
            ctx.fillStyle = "rgba(5, 18, 28, 0.42)";
            ctx.fillRect(px + 2, py + 4, dw, dh);
            ctx.save();
            ctx.translate(px + dw * 0.5, py + dh * 0.5);
            ctx.rotate(Math.PI * 0.5);
            ctx.drawImage(bridgeImg, srcX, srcY, srcW, srcH, -dh * 0.5, -dw * 0.5, dh, dw);
            ctx.restore();
          }
        }
      }
      tex.refresh();
    }
  };

  // src/types.ts
  var UPGRADE_POOL = [
    {
      id: "attack_up",
      name: "\u5F3A\u529B\u5251\u5203",
      tag: "\u653B\u51FB",
      icon: "\u653B",
      description: "\u5168\u6B66\u5668\u4F24\u5BB3 +25%",
      maxLevel: 8
    },
    {
      id: "speed_up",
      name: "\u75BE\u98CE\u6218\u9774",
      tag: "\u79FB\u901F",
      icon: "\u901F",
      description: "\u79FB\u52A8\u901F\u5EA6 +15%",
      maxLevel: 6
    },
    {
      id: "area_up",
      name: "\u66B4\u51FB\u661F\u8292",
      tag: "\u8303\u56F4",
      icon: "\u57DF",
      description: "\u653B\u51FB\u4E0E\u7206\u70B8\u8303\u56F4 +22%",
      maxLevel: 6
    },
    {
      id: "haste_up",
      name: "\u95EA\u7535\u8FDE\u51FB",
      tag: "\u653B\u901F",
      icon: "\u75BE",
      description: "\u5168\u6B66\u5668\u653B\u901F +16%",
      maxLevel: 6
    },
    {
      id: "multishot",
      name: "\u591A\u91CD\u9F50\u5C04",
      tag: "\u5F39\u5E55",
      icon: "\u77E2",
      description: "\u8FDE\u5F29\u4E0E\u706B\u7403\u5F39\u9053 +1",
      maxLevel: 4
    },
    {
      id: "vitality",
      name: "\u751F\u547D\u7231\u5FC3",
      tag: "\u751F\u547D",
      icon: "\u547D",
      description: "\u751F\u547D\u4E0A\u9650 +25 \u5E76\u56DE\u8840 45",
      maxLevel: 99
    },
    {
      id: "magnet",
      name: "\u78C1\u94C1\u62FE\u53D6",
      tag: "\u62FE\u53D6",
      icon: "\u78C1",
      description: "\u5B9D\u77F3\u4E0E\u91D1\u5E01\u5438\u9644 +45%",
      maxLevel: 5
    },
    {
      id: "weapon_axe",
      name: "\u56DE\u65CB\u98DE\u65A7",
      tag: "\u6B66\u5668",
      icon: "\u65A7",
      description: "\u6295\u63B7\u7A7F\u900F\u9B54\u7269\u7684\u65CB\u8F6C\u6218\u65A7",
      maxLevel: 5
    },
    {
      id: "weapon_fire",
      name: "\u70C8\u7130\u706B\u7403",
      tag: "\u6B66\u5668",
      icon: "\u706B",
      description: "\u53D1\u5C04\u547D\u4E2D\u7206\u88C2\u7684\u8303\u56F4\u706B\u7403",
      maxLevel: 5
    },
    {
      id: "weapon_pulse",
      name: "\u795E\u5723\u62A4\u76FE",
      tag: "\u6B66\u5668",
      icon: "\u5149",
      description: "\u91CA\u653E\u73AF\u5F62\u5149\u6CE2\u9707\u9000\u5E76\u707C\u4F24",
      maxLevel: 5
    },
    {
      id: "greed",
      name: "\u9EC4\u91D1\u63A0\u593A",
      tag: "\u6536\u76CA",
      icon: "\u91D1",
      description: "\u91D1\u5E01\u4E0E\u5206\u6570\u83B7\u53D6 +25%",
      maxLevel: 5
    }
  ];
  var SKILL_CODEX = [
    {
      id: "weapon_crossbow",
      name: "\u5965\u672F\u8FDE\u5F29",
      tag: "\u521D\u59CB",
      description: "\u81EA\u52A8\u9501\u5B9A\u6700\u8FD1\u9B54\u7269\u8FDE\u7EED\u5C04\u51FB"
    },
    ...UPGRADE_POOL.map((u) => ({
      id: u.id,
      name: u.name,
      tag: u.tag,
      description: u.description
    }))
  ];

  // src/scenes/GameScene.ts
  var WAVE_DURATION = 22;
  var MAX_ACTIVE_ENEMIES = 80;
  var MAX_ACTIVE_PICKUPS = 180;
  var MAX_ENEMY_PROJECTILES = 48;
  var MAX_FLOATING_TEXTS = 36;
  var MAX_PULSE_RINGS = 10;
  var MAX_ENEMY_RADIUS = 36;
  var GRID_CELL_SIZE = 96;
  var GameScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    screenState = "title";
    highScore = 0;
    prevHighScore = 0;
    isNewRecord = false;
    // Player state
    playerX = WORLD_CENTER;
    playerY = WORLD_CENTER;
    playerFacingLeft = false;
    playerInvuln = 0;
    playerHitFlash = 0;
    playerSprite;
    playerShadow;
    playerMiniHpBg;
    playerMiniHpFill;
    stats;
    // Progression & Wave
    xp = 0;
    xpToNext = 10;
    level = 1;
    wave = 1;
    waveTimer = WAVE_DURATION;
    kills = 0;
    gold = 0;
    score = 0;
    upgradeLevels = /* @__PURE__ */ new Map();
    // Spawners & weapon timers
    spawnTimer = 0;
    crossbowCooldown = 0;
    axeCooldown = 0;
    fireballCooldown = 0;
    pulseCooldown = 0;
    nextEnemyId = 1;
    simFrame = 0;
    // World & active entities
    terrain = new WildernessTerrain();
    terrainRenderer;
    tempPos = { x: 0, y: 0 };
    obstacles = [];
    enemies = [];
    projectiles = [];
    enemyProjectiles = [];
    pickups = [];
    floatingTexts = [];
    pulseRings = [];
    // Object Pools
    enemyPool = [];
    projectilePool = [];
    enemyProjectilePool = [];
    pickupPool = [];
    floatingTextPool = [];
    pulseRingPool = [];
    // Spatial Hash Grid for localized collision & proximity
    enemyGrid = new SpatialGrid(WORLD_SIZE, GRID_CELL_SIZE, MAX_ACTIVE_ENEMIES + 16);
    enemiesDirty = false;
    // Input (Keyboard + Floating Virtual Joystick)
    cursors;
    wasd;
    joyActive = false;
    joyPointerId = -1;
    joyOriginX = 0;
    joyOriginY = 0;
    joyCurrX = 0;
    joyCurrY = 0;
    joyGfx;
    joyDrawn = false;
    // Reusable movement vector to avoid per-frame allocations
    moveVec = { mx: 0, my: 0 };
    lastHudPush = 0;
    titleDemoPhase = 0;
    constructor() {
      super({ key: "GameScene" });
    }
    bindServices(audio, ui) {
      this.audio = audio;
      this.ui = ui;
    }
    init() {
      this.playerFacingLeft = false;
    }
    preload() {
      this.load.image("ground_tile", "assets/backgrounds/wilderness_ground.png");
      this.load.image("water_tile", "assets/backgrounds/terrain_water.png");
      this.load.image("road_tile", "assets/backgrounds/terrain_road.png");
      this.load.image("bridge_sprite", "assets/sprites/terrain_bridge.png");
      this.load.image("water_bolt", "assets/sprites/enemy_water_bolt.png");
      this.load.spritesheet("hero_walk", "assets/sprites/hero_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("slime_move", "assets/sprites/enemy_slime_move_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("goblin_walk", "assets/sprites/enemy_goblin_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("bat_fly", "assets/sprites/enemy_bat_fly_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("skeleton_walk", "assets/sprites/enemy_skeleton_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("water_spirit_swim", "assets/sprites/enemy_water_spirit_swim_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("boss_walk", "assets/sprites/boss_behemoth_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("props_sheet", "assets/sprites/props_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("pickups_sheet", "assets/sprites/pickups_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("projectiles_sheet", "assets/sprites/projectiles_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.enemies = [];
      this.projectiles = [];
      this.enemyProjectiles = [];
      this.pickups = [];
      this.floatingTexts = [];
      this.pulseRings = [];
      this.enemyPool = [];
      this.projectilePool = [];
      this.enemyProjectilePool = [];
      this.pickupPool = [];
      this.floatingTextPool = [];
      this.pulseRingPool = [];
      this.enemyGrid.clear();
      this.enemiesDirty = false;
      this.simFrame = 0;
      this.createAnimations();
      this.setupGroundAndProps();
      this.setupPlayerVisuals();
      this.setupInput();
      this.resetRunStats();
      this.screenState = "title";
      this.cameras.main.setBounds(0, 0, WORLD_SIZE, WORLD_SIZE);
      this.cameras.main.centerOn(this.playerX, this.playerY);
      this.cameras.main.startFollow(this.playerSprite, true, 0.16, 0.16);
      for (let i = 0; i < 6; i++) {
        this.spawnEnemyNearPlayer(i % 2 === 0 ? "slime" : "bat", 260 + i * 28);
      }
      void loadHighScore().then((hs) => {
        this.highScore = Math.max(this.highScore, hs);
        this.prevHighScore = this.highScore;
        this.ui.setTitleHighScore(this.highScore);
        this.pushHud(true);
      });
      this.pushHud(true);
    }
    createAnimations() {
      const specs = [
        { key: "anim_hero_walk", tex: "hero_walk", start: 0, end: 15, fps: 12 },
        { key: "anim_hero_idle", tex: "hero_walk", start: 0, end: 3, fps: 5 },
        { key: "anim_slime_move", tex: "slime_move", start: 0, end: 15, fps: 10 },
        { key: "anim_goblin_walk", tex: "goblin_walk", start: 0, end: 15, fps: 12 },
        { key: "anim_bat_fly", tex: "bat_fly", start: 0, end: 15, fps: 12 },
        { key: "anim_skeleton_walk", tex: "skeleton_walk", start: 0, end: 15, fps: 10 },
        { key: "anim_water_spirit_swim", tex: "water_spirit_swim", start: 0, end: 15, fps: 10 },
        { key: "anim_boss_walk", tex: "boss_walk", start: 0, end: 15, fps: 10 }
      ];
      for (const s of specs) {
        if (!this.anims.exists(s.key)) {
          this.anims.create({
            key: s.key,
            frames: this.anims.generateFrameNumbers(s.tex, { start: s.start, end: s.end }),
            frameRate: s.fps,
            repeat: -1
          });
        }
      }
    }
    resetWorldObjects() {
      for (let i = 0; i < this.enemies.length; i++) {
        this.releaseEnemyToPool(this.enemies[i]);
      }
      this.enemies.length = 0;
      this.enemiesDirty = false;
      this.enemyGrid.clear();
      for (let i = 0; i < this.projectiles.length; i++) {
        this.releaseProjectileToPool(this.projectiles[i]);
      }
      this.projectiles.length = 0;
      for (let i = 0; i < this.enemyProjectiles.length; i++) {
        this.releaseEnemyProjectileToPool(this.enemyProjectiles[i]);
      }
      this.enemyProjectiles.length = 0;
      for (let i = 0; i < this.pickups.length; i++) {
        this.releasePickupToPool(this.pickups[i]);
      }
      this.pickups.length = 0;
      for (let i = 0; i < this.floatingTexts.length; i++) {
        this.releaseFloatingTextToPool(this.floatingTexts[i]);
      }
      this.floatingTexts.length = 0;
      for (let i = 0; i < this.pulseRings.length; i++) {
        this.releasePulseRingToPool(this.pulseRings[i]);
      }
      this.pulseRings.length = 0;
    }
    isSafePropSpot(px, py) {
      if (this.terrain.getTerrainAt(px, py) !== 0 /* LAND */) return false;
      const pad = 44;
      if (this.terrain.getTerrainAt(px - pad, py) !== 0 /* LAND */) return false;
      if (this.terrain.getTerrainAt(px + pad, py) !== 0 /* LAND */) return false;
      if (this.terrain.getTerrainAt(px, py - pad) !== 0 /* LAND */) return false;
      if (this.terrain.getTerrainAt(px, py + pad) !== 0 /* LAND */) return false;
      return true;
    }
    setupGroundAndProps() {
      this.terrainRenderer = new TerrainRenderer(this, this.terrain);
      this.terrainRenderer.create();
      this.obstacles = [];
      let seed = 13379;
      const rand = () => {
        seed = seed * 1664525 + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < 110 && this.obstacles.length < 75; i++) {
        const px = 220 + rand() * (WORLD_SIZE - 440);
        const py = 220 + rand() * (WORLD_SIZE - 440);
        const distFromSpawn = Math.hypot(px - WORLD_CENTER, py - WORLD_CENTER);
        if (distFromSpawn < 280) continue;
        if (!this.isSafePropSpot(px, py)) continue;
        const frame = Math.floor(rand() * 4);
        const sprite = this.add.image(px, py, "props_sheet", frame);
        sprite.setOrigin(0.5, 0.88);
        const scale = frame === 3 ? 0.24 : 0.21;
        sprite.setScale(scale);
        sprite.setDepth(py);
        const radius = frame === 2 ? 0 : frame === 3 ? 20 : 22;
        this.obstacles.push({ x: px, y: py, radius, sprite });
      }
    }
    setupPlayerVisuals() {
      this.playerShadow = this.add.ellipse(WORLD_CENTER, WORLD_CENTER + 16, 36, 14, 0, 0.42);
      this.playerShadow.setDepth(WORLD_CENTER - 1);
      this.playerSprite = this.add.sprite(WORLD_CENTER, WORLD_CENTER, "hero_walk", 0);
      this.playerSprite.setOrigin(0.5, 0.85);
      this.playerSprite.setScale(0.215);
      this.playerSprite.setDepth(WORLD_CENTER);
      this.playerSprite.play("anim_hero_idle");
      this.playerMiniHpBg = this.add.rectangle(WORLD_CENTER, WORLD_CENTER + 24, 44, 6, 854546, 0.88);
      this.playerMiniHpBg.setStrokeStyle(1, 4537177);
      this.playerMiniHpBg.setDepth(9998);
      this.playerMiniHpFill = this.add.rectangle(WORLD_CENTER - 21, WORLD_CENTER + 24, 42, 4, 4842344, 1);
      this.playerMiniHpFill.setOrigin(0, 0.5);
      this.playerMiniHpFill.setDepth(9999);
      this.joyGfx = this.add.graphics();
      this.joyGfx.setScrollFactor(0);
      this.joyGfx.setDepth(1e4);
      this.joyDrawn = false;
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D)
        };
      }
      this.input.on("pointerdown", (pointer) => {
        if (this.screenState !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.joyActive = true;
        this.joyPointerId = pointer.id;
        this.joyOriginX = pointer.x;
        this.joyOriginY = pointer.y;
        this.joyCurrX = pointer.x;
        this.joyCurrY = pointer.y;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.joyActive || pointer.id !== this.joyPointerId) return;
        this.joyCurrX = pointer.x;
        this.joyCurrY = pointer.y;
      });
      const endJoy = (pointer) => {
        if (pointer.id === this.joyPointerId) {
          this.joyActive = false;
          this.joyPointerId = -1;
        }
      };
      this.input.on("pointerup", endJoy);
      this.input.on("pointerupoutside", endJoy);
    }
    resetRunStats() {
      this.playerX = WORLD_CENTER;
      this.playerY = WORLD_CENTER;
      this.playerFacingLeft = false;
      this.playerInvuln = 0;
      this.playerHitFlash = 0;
      this.playerSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.stats = {
        hp: 100,
        maxHp: 100,
        moveSpeed: 215,
        attackMult: 1,
        attackSpeedMult: 1,
        areaMult: 1,
        pickupRange: 105,
        extraProjectiles: 0,
        greedMult: 1,
        crossbowLevel: 1,
        axeLevel: 0,
        fireballLevel: 0,
        pulseLevel: 0
      };
      this.xp = 0;
      this.xpToNext = 10;
      this.level = 1;
      this.wave = 1;
      this.waveTimer = WAVE_DURATION;
      this.kills = 0;
      this.gold = 0;
      this.score = 0;
      this.isNewRecord = false;
      this.prevHighScore = this.highScore;
      this.upgradeLevels.clear();
      this.spawnTimer = 0.2;
      this.crossbowCooldown = 0.25;
      this.axeCooldown = 0.6;
      this.fireballCooldown = 0.8;
      this.pulseCooldown = 1;
      this.simFrame = 0;
      this.joyActive = false;
      this.joyPointerId = -1;
      this.syncPlayerVisuals();
    }
    startNewRun() {
      this.resetWorldObjects();
      this.resetRunStats();
      this.screenState = "playing";
      this.audio.unlockAndStartBgm();
      this.audio.setBgmDuck(false);
      this.cameras.main.centerOn(this.playerX, this.playerY);
      this.ui.showWaveBanner("\u7B2C 1 \u6CE2");
      for (let i = 0; i < 5; i++) {
        this.spawnEnemyNearPlayer("slime", 330 + i % 3 * 35);
      }
      this.spawnEnemyNearPlayer("water_spirit");
      this.pushHud(true);
    }
    togglePause() {
      if (this.screenState === "playing") {
        this.screenState = "paused";
        this.audio.setBgmDuck(true);
        this.pushHud(true);
      } else if (this.screenState === "paused") {
        this.screenState = "playing";
        this.audio.setBgmDuck(false);
        this.pushHud(true);
      }
    }
    pauseSimulation() {
      if (this.screenState === "playing") {
        this.screenState = "paused";
        this.pushHud(true);
      }
    }
    resumeSimulation() {
      if (this.screenState === "paused") {
        this.screenState = "playing";
        this.pushHud(true);
      }
    }
    applyUpgrade(id) {
      if (this.screenState !== "levelup") return;
      const prev = this.upgradeLevels.get(id) ?? 0;
      this.upgradeLevels.set(id, prev + 1);
      switch (id) {
        case "attack_up":
          this.stats.attackMult += 0.25;
          break;
        case "speed_up":
          this.stats.moveSpeed *= 1.15;
          break;
        case "area_up":
          this.stats.areaMult += 0.22;
          break;
        case "haste_up":
          this.stats.attackSpeedMult += 0.16;
          break;
        case "multishot":
          this.stats.extraProjectiles += 1;
          break;
        case "vitality":
          this.stats.maxHp += 25;
          this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + 45);
          break;
        case "magnet":
          this.stats.pickupRange *= 1.45;
          break;
        case "weapon_axe":
          this.stats.axeLevel += 1;
          break;
        case "weapon_fire":
          this.stats.fireballLevel += 1;
          break;
        case "weapon_pulse":
          this.stats.pulseLevel += 1;
          break;
        case "greed":
          this.stats.greedMult += 0.25;
          break;
      }
      this.screenState = "playing";
      this.audio.setBgmDuck(false);
      this.pushHud(true);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, Math.max(0, delta / 1e3));
      if (this.screenState === "title") {
        this.stepTitlePreview(dt);
        this.drawJoystickOverlay();
        return;
      }
      if (this.screenState !== "playing") {
        this.drawJoystickOverlay();
        return;
      }
      this.stepSimulation(dt);
      this.drawJoystickOverlay();
    }
    stepTitlePreview(dt) {
      this.titleDemoPhase += dt;
      this.terrainRenderer.update(dt);
      if (this.playerSprite.anims.currentAnim?.key !== "anim_hero_idle") {
        this.playerSprite.play("anim_hero_idle", true);
      }
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        const ang = this.titleDemoPhase * 0.55 + e.id * 1.1;
        const targetX = WORLD_CENTER + Math.cos(ang) * 240;
        const targetY = WORLD_CENTER + Math.sin(ang) * 180;
        const dx = targetX - e.x;
        const dy = targetY - e.y;
        const d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * e.speed * 0.65 * dt;
        e.y += dy / d * e.speed * 0.65 * dt;
        if (!e.isFlying) {
          this.tempPos.x = e.x;
          this.tempPos.y = e.y;
          this.terrain.resolveTerrainCollision(this.tempPos, e.radius * 0.8, e.isAquatic);
          e.x = this.tempPos.x;
          e.y = this.tempPos.y;
        }
        e.sprite.setFlipX(dx < 0);
        e.sprite.setPosition(e.x, e.y);
        const depthY = Math.round(e.y);
        if (depthY !== e.lastDepth) {
          e.lastDepth = depthY;
          e.sprite.setDepth(depthY);
        }
      }
    }
    simSeconds(seconds) {
      const steps = Math.max(1, Math.round(seconds / (1 / 60)));
      const stepDt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        if (this.screenState === "playing") {
          this.stepSimulation(stepDt);
        }
      }
      this.pushHud(true);
    }
    stepSimulation(dt) {
      this.simFrame += 1;
      this.terrainRenderer.update(dt);
      this.updatePlayer(dt);
      this.updateWaveAndSpawning(dt);
      this.rebuildEnemyGrid();
      this.updateWeapons(dt);
      this.updateProjectiles(dt);
      if (this.enemiesDirty) {
        this.compactDeadEnemies();
        this.rebuildEnemyGrid();
      }
      this.updateEnemies(dt);
      if (this.enemiesDirty) {
        this.compactDeadEnemies();
      }
      this.updateEnemyProjectiles(dt);
      this.updatePickups(dt);
      this.updateEffects(dt);
      this.lastHudPush += dt;
      if (this.lastHudPush >= 0.08) {
        this.lastHudPush = 0;
        this.pushHud(false);
      }
    }
    rebuildEnemyGrid() {
      const count = this.enemies.length;
      this.enemyGrid.ensureCapacity(count);
      this.enemyGrid.clear();
      for (let i = 0; i < count; i++) {
        const e = this.enemies[i];
        if (e.active) {
          this.enemyGrid.insert(i, e.x, e.y);
        }
      }
    }
    compactDeadEnemies() {
      let write = 0;
      const arr = this.enemies;
      for (let i = 0; i < arr.length; i++) {
        const e = arr[i];
        if (e.active) {
          if (write !== i) arr[write] = e;
          write++;
        }
      }
      arr.length = write;
      this.enemiesDirty = false;
    }
    getMovementVector() {
      let mx = 0;
      let my = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown) mx -= 1;
        if (this.cursors.right.isDown) mx += 1;
        if (this.cursors.up.isDown) my -= 1;
        if (this.cursors.down.isDown) my += 1;
      }
      if (this.wasd) {
        if (this.wasd.A.isDown) mx -= 1;
        if (this.wasd.D.isDown) mx += 1;
        if (this.wasd.W.isDown) my -= 1;
        if (this.wasd.S.isDown) my += 1;
      }
      if (this.joyActive) {
        const dx = this.joyCurrX - this.joyOriginX;
        const dy = this.joyCurrY - this.joyOriginY;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          const clamped = Math.min(1, dist / 48);
          mx = dx / dist * clamped;
          my = dy / dist * clamped;
        }
      }
      const gp = pollHardwareGamepad();
      if (Math.abs(gp.x) > 0.1 || Math.abs(gp.y) > 0.1) {
        mx = gp.x;
        my = gp.y;
      }
      const lenSq = mx * mx + my * my;
      if (lenSq > 1) {
        const len = Math.sqrt(lenSq);
        mx /= len;
        my /= len;
      }
      this.moveVec.mx = mx;
      this.moveVec.my = my;
      return this.moveVec;
    }
    updatePlayer(dt) {
      const { mx, my } = this.getMovementVector();
      const moving = mx * mx + my * my > 25e-4;
      const onRoad = this.terrain.isRoadOrBridgeAt(this.playerX, this.playerY);
      const terrainSpeedMult = onRoad ? 1.15 : 1;
      if (moving) {
        this.playerX += mx * this.stats.moveSpeed * terrainSpeedMult * dt;
        this.playerY += my * this.stats.moveSpeed * terrainSpeedMult * dt;
        if (Math.abs(mx) > 0.05) {
          this.playerFacingLeft = mx < 0;
        }
      }
      this.playerX = import_phaser.default.Math.Clamp(this.playerX, 90, WORLD_SIZE - 90);
      this.playerY = import_phaser.default.Math.Clamp(this.playerY, 90, WORLD_SIZE - 90);
      const pRad = 18;
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        if (obs.radius <= 0) continue;
        const dx = this.playerX - obs.x;
        const dy = this.playerY - obs.y;
        const minDist = pRad + obs.radius;
        const d2 = dx * dx + dy * dy;
        if (d2 < minDist * minDist && d2 > 1e-4) {
          const dist = Math.sqrt(d2);
          const push = minDist - dist;
          this.playerX += dx / dist * push;
          this.playerY += dy / dist * push;
        }
      }
      this.tempPos.x = this.playerX;
      this.tempPos.y = this.playerY;
      this.terrain.resolveTerrainCollision(this.tempPos, 16, false);
      this.playerX = this.tempPos.x;
      this.playerY = this.tempPos.y;
      if (this.playerInvuln > 0) this.playerInvuln = Math.max(0, this.playerInvuln - dt);
      if (this.playerHitFlash > 0) {
        this.playerHitFlash = Math.max(0, this.playerHitFlash - dt);
        if (this.playerHitFlash === 0) {
          this.playerSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      if (moving) {
        if (this.playerSprite.anims.currentAnim?.key !== "anim_hero_walk") {
          this.playerSprite.play("anim_hero_walk", true);
        }
        this.playerSprite.anims.timeScale = onRoad ? 1.15 : 1;
      } else {
        if (this.playerSprite.anims.currentAnim?.key !== "anim_hero_idle") {
          this.playerSprite.play("anim_hero_idle", true);
        }
        this.playerSprite.anims.timeScale = 1;
      }
      this.syncPlayerVisuals();
    }
    syncPlayerVisuals() {
      this.playerSprite.setPosition(this.playerX, this.playerY);
      this.playerSprite.setFlipX(this.playerFacingLeft);
      this.playerSprite.setDepth(this.playerY);
      this.playerSprite.setAlpha(this.playerInvuln > 0 ? Math.floor(this.playerInvuln * 20) % 2 === 0 ? 0.6 : 1 : 1);
      this.playerShadow.setPosition(this.playerX, this.playerY + 6);
      this.playerShadow.setDepth(this.playerY - 1);
      this.playerMiniHpBg.setPosition(this.playerX, this.playerY + 14);
      this.playerMiniHpFill.setPosition(this.playerX - 21, this.playerY + 14);
      const ratio = Math.max(0, Math.min(1, this.stats.hp / Math.max(1, this.stats.maxHp)));
      this.playerMiniHpFill.width = 42 * ratio;
    }
    updateWaveAndSpawning(dt) {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.wave += 1;
        this.waveTimer = WAVE_DURATION;
        this.score += Math.round(50 * this.wave * this.stats.greedMult);
        if (this.wave % 5 === 0) {
          const tier = Math.max(1, Math.floor(this.wave / 5));
          const bossTitle = this.getBossName(tier);
          this.audio.playSfx("boss", 500);
          this.ui.showWaveBanner(`${bossTitle} \xB7 \u7B2C ${this.wave} \u6CE2`, true);
          this.spawnEnemyNearPlayer("boss", 460);
        } else {
          this.ui.showWaveBanner(`\u7B2C ${this.wave} \u6CE2`, false);
        }
        this.pushHud(true);
      }
      this.spawnTimer -= dt;
      const maxEnemies = Math.min(MAX_ACTIVE_ENEMIES, 20 + this.wave * 10);
      if (this.spawnTimer <= 0 && this.enemies.length < maxEnemies) {
        const interval = Math.max(0.28, 1.35 - this.wave * 0.08);
        this.spawnTimer = interval;
        const batchSize = 1 + Math.floor(this.wave / 2) + (this.wave >= 5 ? 1 : 0);
        for (let i = 0; i < Math.min(batchSize, 6); i++) {
          if (this.enemies.length >= maxEnemies) break;
          this.spawnEnemyNearPlayer(this.pickEnemyKindForWave(this.wave));
        }
      }
    }
    getBossName(tier) {
      if (tier <= 1) return "\u7CBE\u82F1\u9996\u9886 \xB7 \u8352\u91CE\u708E\u9B54";
      if (tier === 2) return "\u6DF1\u6E0A\u9738\u4E3B \xB7 \u7194\u5CA9\u5DE8\u517D";
      return "\u672B\u65E5\u9886\u4E3B \xB7 \u70BC\u72F1\u9B54\u7687";
    }
    pickEnemyKindForWave(wave) {
      const r = Math.random();
      if (wave <= 1) return r < 0.22 ? "water_spirit" : "slime";
      if (wave === 2) {
        if (r < 0.18) return "water_spirit";
        if (r < 0.42) return "bat";
        if (r < 0.8) return "slime";
        return "goblin";
      }
      if (wave === 3) {
        if (r < 0.16) return "water_spirit";
        if (r < 0.34) return "caster";
        if (r < 0.58) return "bat";
        if (r < 0.78) return "goblin";
        return "slime";
      }
      if (wave === 4) {
        if (r < 0.16) return "water_spirit";
        if (r < 0.36) return "caster";
        if (r < 0.56) return "skeleton";
        if (r < 0.8) return "bat";
        return "goblin";
      }
      if (r < 0.16) return "water_spirit";
      if (r < 0.36) return "caster";
      if (r < 0.58) return "skeleton";
      if (r < 0.82) return "bat";
      return "goblin";
    }
    evictFarthestRegularEnemy() {
      let farthestIdx = -1;
      let farthestD2 = -1;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.active || e.isBoss) continue;
        const dx = e.x - this.playerX;
        const dy = e.y - this.playerY;
        const d2 = dx * dx + dy * dy;
        if (d2 > farthestD2) {
          farthestD2 = d2;
          farthestIdx = i;
        }
      }
      if (farthestIdx === -1) return false;
      const evicted = this.enemies[farthestIdx];
      this.releaseEnemyToPool(evicted);
      const last = this.enemies.length - 1;
      if (farthestIdx !== last) {
        this.enemies[farthestIdx] = this.enemies[last];
      }
      this.enemies.pop();
      return true;
    }
    acquireEnemy(kind, tex, anim, scale, baseTint, ex, ey, isBoss, bossTier) {
      const originY = isBoss ? 0.88 : kind === "water_spirit" ? 0.72 : 0.85;
      const crownLabel = bossTier >= 2 ? "\u2605 \u6DF1\u6E0A\u9738\u4E3B \u2605" : "\u2605 \u7CBE\u82F1\u9996\u9886 \u2605";
      const pooled = this.enemyPool.pop();
      if (pooled) {
        pooled.sprite.setTexture(tex, 0);
        pooled.sprite.setOrigin(0.5, originY);
        pooled.sprite.setScale(scale);
        pooled.sprite.setPosition(ex, ey);
        const depthY2 = Math.round(ey);
        pooled.sprite.setDepth(depthY2);
        pooled.lastDepth = depthY2;
        if (baseTint !== null) {
          pooled.sprite.setTint(baseTint).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          pooled.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
        pooled.sprite.setActive(true).setVisible(true);
        pooled.sprite.play(anim, true);
        pooled.hpBg.setVisible(false).setActive(!isBoss);
        pooled.hpFill.setVisible(false).setActive(!isBoss);
        pooled.hpFill.width = 28;
        if (isBoss) {
          if (!pooled.aura) {
            pooled.aura = this.add.circle(ex, ey - 14, 52, 16734751, 0.22);
            pooled.aura.setStrokeStyle(3, 16765516, 0.9);
          } else {
            pooled.aura.setPosition(ex, ey - 14);
            pooled.aura.setScale(1);
            pooled.aura.setActive(true).setVisible(true);
          }
          pooled.aura.setDepth(depthY2 - 2);
          if (!pooled.bossCrown) {
            pooled.bossCrown = this.add.text(ex, ey - 86, crownLabel, {
              fontFamily: 'Silkscreen, "Noto Sans SC", sans-serif',
              fontSize: "13px",
              fontStyle: "bold",
              color: "#ffd24c",
              stroke: "#2b0900",
              strokeThickness: 4
            });
            pooled.bossCrown.setOrigin(0.5, 0.5);
            pooled.bossCrown.setDepth(10001);
          } else {
            pooled.bossCrown.setText(crownLabel);
            pooled.bossCrown.setPosition(ex, ey - 86);
            pooled.bossCrown.setActive(true).setVisible(true);
          }
        } else {
          if (pooled.aura) pooled.aura.setActive(false).setVisible(false);
          if (pooled.bossCrown) pooled.bossCrown.setActive(false).setVisible(false);
        }
        pooled.kind = kind;
        pooled.baseTint = baseTint;
        pooled.bossTier = bossTier;
        return pooled;
      }
      const depthY = Math.round(ey);
      let aura = null;
      let bossCrown = null;
      if (isBoss) {
        aura = this.add.circle(ex, ey - 14, 52, 16734751, 0.22);
        aura.setStrokeStyle(3, 16765516, 0.9);
        aura.setDepth(depthY - 2);
        bossCrown = this.add.text(ex, ey - 86, crownLabel, {
          fontFamily: 'Silkscreen, "Noto Sans SC", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd24c",
          stroke: "#2b0900",
          strokeThickness: 4
        });
        bossCrown.setOrigin(0.5, 0.5);
        bossCrown.setDepth(10001);
      }
      const sprite = this.add.sprite(ex, ey, tex, 0);
      sprite.setOrigin(0.5, originY);
      sprite.setScale(scale);
      sprite.setDepth(depthY);
      if (baseTint !== null) {
        sprite.setTint(baseTint).setTintMode(import_phaser.default.TintModes.MULTIPLY);
      }
      sprite.play(anim);
      const hpBg = this.add.rectangle(ex, ey - 38, 30, 4, 1051672, 0.85);
      hpBg.setDepth(9990);
      hpBg.setVisible(false).setActive(!isBoss);
      const hpFill = this.add.rectangle(ex - 14, ey - 38, 28, 2, 16731482, 1);
      hpFill.setOrigin(0, 0.5);
      hpFill.setDepth(9991);
      hpFill.setVisible(false).setActive(!isBoss);
      return {
        active: true,
        id: 0,
        aiBatch: 0,
        kind,
        x: ex,
        y: ey,
        vx: 0,
        vy: 0,
        hp: 1,
        maxHp: 1,
        speed: 0,
        damage: 0,
        radius: 16,
        baseScale: scale,
        baseTint,
        xpValue: 0,
        goldChance: 0,
        scoreValue: 0,
        isBoss,
        bossTier,
        isAquatic: false,
        isRanged: false,
        isFlying: false,
        flashTimer: 0,
        knockVx: 0,
        knockVy: 0,
        dashTimer: 0,
        dashCooldown: 4.5,
        attackCooldown: 2,
        strafeDir: 1,
        lastDepth: depthY,
        sprite,
        aura,
        bossCrown,
        hpBg,
        hpFill
      };
    }
    releaseEnemyToPool(e) {
      e.active = false;
      e.sprite.stop();
      e.sprite.setActive(false).setVisible(false);
      e.hpBg.setActive(false).setVisible(false);
      e.hpFill.setActive(false).setVisible(false);
      if (e.aura) {
        e.aura.setActive(false).setVisible(false);
      }
      if (e.bossCrown) {
        e.bossCrown.setActive(false).setVisible(false);
      }
      this.enemyPool.push(e);
    }
    spawnEnemyNearPlayer(requestedKind, customDist) {
      if (this.enemies.length >= MAX_ACTIVE_ENEMIES) {
        if (requestedKind !== "boss") return;
        if (!this.evictFarthestRegularEnemy()) return;
      }
      let kind = requestedKind;
      const cam = this.cameras.main;
      const halfDiag = Math.hypot(cam.width || 960, cam.height || 640) * 0.56;
      const dist = customDist ?? Math.max(380, halfDiag + 40 + Math.random() * 90);
      let ex = 0;
      let ey = 0;
      if (kind === "water_spirit") {
        const waterSpot = this.terrain.findWaterSpawnNear(
          this.playerX,
          this.playerY,
          240,
          Math.max(580, dist + 140)
        );
        if (waterSpot) {
          ex = waterSpot.x;
          ey = waterSpot.y;
        } else {
          kind = this.wave >= 3 ? "caster" : this.wave >= 2 ? "goblin" : "slime";
        }
      }
      if (kind !== "water_spirit") {
        const isFlying2 = kind === "bat";
        let found = false;
        for (let attempt = 0; attempt < 8; attempt++) {
          const angle = Math.random() * Math.PI * 2;
          const cx = import_phaser.default.Math.Clamp(this.playerX + Math.cos(angle) * dist, 80, WORLD_SIZE - 80);
          const cy = import_phaser.default.Math.Clamp(this.playerY + Math.sin(angle) * dist, 80, WORLD_SIZE - 80);
          if (isFlying2 || !this.terrain.isWaterAt(cx, cy)) {
            ex = cx;
            ey = cy;
            found = true;
            break;
          }
        }
        if (!found) {
          const angle = Math.random() * Math.PI * 2;
          this.tempPos.x = import_phaser.default.Math.Clamp(this.playerX + Math.cos(angle) * dist, 80, WORLD_SIZE - 80);
          this.tempPos.y = import_phaser.default.Math.Clamp(this.playerY + Math.sin(angle) * dist, 80, WORLD_SIZE - 80);
          this.terrain.resolveTerrainCollision(this.tempPos, 24, false);
          ex = this.tempPos.x;
          ey = this.tempPos.y;
        }
      }
      const hpScale = 1 + (this.wave - 1) * 0.26 + Math.max(0, this.wave - 6) * 0.08;
      const dmgScale = 1 + (this.wave - 1) * 0.08;
      const spdScale = 1 + Math.min(0.45, (this.wave - 1) * 0.04);
      let tex = "slime_move";
      let anim = "anim_slime_move";
      let scale = 0.185;
      let baseTint = null;
      let baseHp = 22;
      let baseSpeed = 74;
      let baseDamage = 8;
      let radius = 16;
      let xpValue = 3;
      let goldChance = 0.22;
      let scoreValue = 15;
      let isBoss = false;
      let bossTier = 0;
      const isAquatic = kind === "water_spirit";
      const isRanged = kind === "water_spirit" || kind === "caster";
      const isFlying = kind === "bat";
      if (kind === "goblin") {
        tex = "goblin_walk";
        anim = "anim_goblin_walk";
        scale = 0.2;
        baseHp = 32;
        baseSpeed = 104;
        baseDamage = 10;
        radius = 17;
        xpValue = 5;
        goldChance = 0.3;
        scoreValue = 25;
      } else if (kind === "bat") {
        tex = "bat_fly";
        anim = "anim_bat_fly";
        scale = 0.195;
        baseHp = 16;
        baseSpeed = 134;
        baseDamage = 8;
        radius = 14;
        xpValue = 4;
        goldChance = 0.24;
        scoreValue = 20;
      } else if (kind === "caster") {
        tex = "goblin_walk";
        anim = "anim_goblin_walk";
        scale = 0.21;
        baseTint = 13204479;
        baseHp = 28;
        baseSpeed = 80;
        baseDamage = 11;
        radius = 16;
        xpValue = 6;
        goldChance = 0.36;
        scoreValue = 35;
      } else if (kind === "skeleton") {
        tex = "skeleton_walk";
        anim = "anim_skeleton_walk";
        scale = 0.265;
        baseHp = 82;
        baseSpeed = 68;
        baseDamage = 16;
        radius = 23;
        xpValue = 10;
        goldChance = 0.5;
        scoreValue = 50;
      } else if (kind === "water_spirit") {
        tex = "water_spirit_swim";
        anim = "anim_water_spirit_swim";
        scale = 0.215;
        baseHp = 34;
        baseSpeed = 76;
        baseDamage = 11;
        radius = 16;
        xpValue = 6;
        goldChance = 0.35;
        scoreValue = 35;
      } else if (kind === "boss") {
        tex = "boss_walk";
        anim = "anim_boss_walk";
        scale = 0.4;
        bossTier = Math.max(1, Math.floor(this.wave / 5));
        baseHp = Math.round(1100 * Math.pow(bossTier, 1.35));
        baseSpeed = 94;
        baseDamage = 20 + bossTier * 5;
        radius = 35;
        xpValue = 50;
        goldChance = 1;
        scoreValue = 500 * bossTier;
        isBoss = true;
      }
      const maxHp = Math.round(baseHp * (isBoss ? 1 : hpScale));
      const damage = Math.round(baseDamage * (isBoss ? 1 : dmgScale));
      const speed = baseSpeed * (isBoss ? Math.min(1.28, spdScale) : spdScale);
      const entity = this.acquireEnemy(kind, tex, anim, scale, baseTint, ex, ey, isBoss, bossTier);
      const id = this.nextEnemyId++;
      const dx = this.playerX - ex;
      const dy = this.playerY - ey;
      const d = Math.hypot(dx, dy) || 1;
      entity.active = true;
      entity.id = id;
      entity.aiBatch = id & 1;
      entity.x = ex;
      entity.y = ey;
      entity.vx = dx / d * speed;
      entity.vy = dy / d * speed;
      entity.hp = maxHp;
      entity.maxHp = maxHp;
      entity.speed = speed;
      entity.damage = damage;
      entity.radius = radius;
      entity.baseScale = scale;
      entity.baseTint = baseTint;
      entity.xpValue = xpValue;
      entity.goldChance = goldChance;
      entity.scoreValue = scoreValue;
      entity.isBoss = isBoss;
      entity.bossTier = bossTier;
      entity.isAquatic = isAquatic;
      entity.isRanged = isRanged;
      entity.isFlying = isFlying;
      entity.flashTimer = 0;
      entity.knockVx = 0;
      entity.knockVy = 0;
      entity.dashTimer = 0;
      entity.dashCooldown = 4.5;
      entity.attackCooldown = isBoss ? 3.5 : 1.2 + Math.random() * 1;
      entity.strafeDir = id % 2 === 0 ? 1 : -1;
      entity.sprite.setFlipX(dx < 0);
      this.enemies.push(entity);
    }
    findNearestEnemy(maxRange) {
      const grid = this.enemyGrid;
      const pcx = grid.cellCoord(this.playerX);
      const pcy = grid.cellCoord(this.playerY);
      const maxRing = Math.ceil(maxRange * grid.invCellSize) + 1;
      const cols = grid.cols;
      const cellHead = grid.cellHead;
      const next = grid.next;
      const enemies = this.enemies;
      let best = null;
      let bestD2 = maxRange * maxRange;
      for (let r = 0; r <= maxRing; r++) {
        if (r >= 2 && best !== null) {
          const minRingDist = (r - 1) * grid.cellSize;
          if (minRingDist * minRingDist >= bestD2) break;
        }
        const minCx = Math.max(0, pcx - r);
        const maxCx = Math.min(cols - 1, pcx + r);
        const minCy = Math.max(0, pcy - r);
        const maxCy = Math.min(cols - 1, pcy + r);
        for (let cy = minCy; cy <= maxCy; cy++) {
          const rowOff = cy * cols;
          for (let cx = minCx; cx <= maxCx; cx++) {
            if (r > 0 && cx > pcx - r && cx < pcx + r && cy > pcy - r && cy < pcy + r) {
              continue;
            }
            let idx = cellHead[rowOff + cx];
            while (idx !== -1) {
              const e = enemies[idx];
              if (e.active) {
                const dx = e.x - this.playerX;
                const dy = e.y - this.playerY;
                const d2 = dx * dx + dy * dy;
                if (d2 < bestD2) {
                  bestD2 = d2;
                  best = e;
                }
              }
              idx = next[idx];
            }
          }
        }
      }
      return best;
    }
    updateWeapons(dt) {
      const haste = this.stats.attackSpeedMult;
      this.crossbowCooldown -= dt * haste;
      if (this.crossbowCooldown <= 0) {
        const target = this.findNearestEnemy(520 * this.stats.areaMult);
        if (target) {
          this.crossbowCooldown = 0.56;
          const count = 1 + this.stats.extraProjectiles;
          const baseAngle = Math.atan2(target.y - this.playerY, target.x - this.playerX);
          const spread = 0.16;
          for (let i = 0; i < count; i++) {
            const offset = (i - (count - 1) / 2) * spread;
            const ang = baseAngle + offset;
            this.spawnProjectile("bolt", ang, 540, 22 * this.stats.attackMult, 14, 1, 1.35, 0);
          }
          this.audio.playSfx("shoot", 70);
        } else {
          this.crossbowCooldown = 0.1;
        }
      }
      if (this.stats.axeLevel > 0) {
        this.axeCooldown -= dt * haste;
        if (this.axeCooldown <= 0) {
          this.axeCooldown = Math.max(0.75, 1.55 - this.stats.axeLevel * 0.12);
          const count = 1 + Math.floor(this.stats.axeLevel / 2);
          const target = this.findNearestEnemy(460 * this.stats.areaMult);
          const baseAng = target ? Math.atan2(target.y - this.playerY, target.x - this.playerX) : this.playerFacingLeft ? Math.PI : 0;
          for (let i = 0; i < count; i++) {
            const ang = baseAng + i * Math.PI * 2 / count;
            this.spawnProjectile(
              "axe",
              ang,
              340,
              (26 + this.stats.axeLevel * 9) * this.stats.attackMult,
              22 * this.stats.areaMult,
              99,
              1.25,
              0
            );
          }
          this.audio.playSfx("axe", 120);
        }
      }
      if (this.stats.fireballLevel > 0) {
        this.fireballCooldown -= dt * haste;
        if (this.fireballCooldown <= 0) {
          const target = this.findNearestEnemy(500 * this.stats.areaMult);
          if (target) {
            this.fireballCooldown = Math.max(0.95, 2 - this.stats.fireballLevel * 0.16);
            const count = 1 + this.stats.extraProjectiles + (this.stats.fireballLevel >= 4 ? 1 : 0);
            const baseAng = Math.atan2(target.y - this.playerY, target.x - this.playerX);
            for (let i = 0; i < count; i++) {
              const ang = baseAng + (i - (count - 1) / 2) * 0.25;
              this.spawnProjectile(
                "fireball",
                ang,
                370,
                (34 + this.stats.fireballLevel * 12) * this.stats.attackMult,
                18,
                1,
                1.4,
                (86 + this.stats.fireballLevel * 12) * this.stats.areaMult
              );
            }
            this.audio.playSfx("fire", 140);
          } else {
            this.fireballCooldown = 0.15;
          }
        }
      }
      if (this.stats.pulseLevel > 0) {
        this.pulseCooldown -= dt * haste;
        if (this.pulseCooldown <= 0) {
          this.pulseCooldown = Math.max(1.2, 2.4 - this.stats.pulseLevel * 0.18);
          const radius = (115 + this.stats.pulseLevel * 18) * this.stats.areaMult;
          const dmg = (20 + this.stats.pulseLevel * 8) * this.stats.attackMult;
          this.triggerPulseWave(this.playerX, this.playerY, radius, 6223359);
          const grid = this.enemyGrid;
          const qR = radius + MAX_ENEMY_RADIUS;
          const minCx = grid.cellCoord(this.playerX - qR);
          const maxCx = grid.cellCoord(this.playerX + qR);
          const minCy = grid.cellCoord(this.playerY - qR);
          const maxCy = grid.cellCoord(this.playerY + qR);
          const cols = grid.cols;
          const cellHead = grid.cellHead;
          const next = grid.next;
          for (let cy = minCy; cy <= maxCy; cy++) {
            const rowOff = cy * cols;
            for (let cx = minCx; cx <= maxCx; cx++) {
              let idx = cellHead[rowOff + cx];
              while (idx !== -1) {
                const e = this.enemies[idx];
                idx = next[idx];
                if (!e.active) continue;
                const dx = e.x - this.playerX;
                const dy = e.y - this.playerY;
                const hitR = radius + e.radius;
                const d2 = dx * dx + dy * dy;
                if (d2 <= hitR * hitR) {
                  const d = Math.sqrt(d2) || 1;
                  this.damageEnemy(e, dmg, dx / d, dy / d, 210);
                }
              }
            }
          }
        }
      }
    }
    spawnProjectile(kind, angle, speed, damage, radius, pierce, maxLife, aoeRadius) {
      const frame = kind === "bolt" ? 0 : kind === "axe" ? 1 : 2;
      const scale = (kind === "axe" ? 0.18 : 0.145) * (kind === "bolt" ? 1 : Math.min(1.4, this.stats.areaMult));
      const px = this.playerX;
      const py = this.playerY - 12;
      const depth = Math.round(this.playerY + 20);
      let proj = this.projectilePool.pop();
      if (proj) {
        proj.kind = kind;
        proj.x = px;
        proj.y = py;
        proj.vx = Math.cos(angle) * speed;
        proj.vy = Math.sin(angle) * speed;
        proj.damage = damage;
        proj.radius = radius;
        proj.pierce = pierce;
        proj.life = maxLife;
        proj.maxLife = maxLife;
        proj.aoeRadius = aoeRadius;
        proj.lastDepth = depth;
        proj.hitIds.clear();
        proj.sprite.setFrame(frame);
        proj.sprite.setScale(scale);
        proj.sprite.setRotation(angle);
        proj.sprite.setPosition(px, py);
        proj.sprite.setDepth(depth);
        proj.sprite.setActive(true).setVisible(true);
      } else {
        const sprite = this.add.sprite(px, py, "projectiles_sheet", frame);
        sprite.setOrigin(0.5, 0.5);
        sprite.setScale(scale);
        sprite.setRotation(angle);
        sprite.setDepth(depth);
        proj = {
          kind,
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          damage,
          radius,
          pierce,
          life: maxLife,
          maxLife,
          aoeRadius,
          lastDepth: depth,
          hitIds: /* @__PURE__ */ new Set(),
          sprite
        };
      }
      this.projectiles.push(proj);
    }
    releaseProjectileToPool(p) {
      p.hitIds.clear();
      p.sprite.setActive(false).setVisible(false);
      this.projectilePool.push(p);
    }
    spawnEnemyProjectile(x, y, angle, speed, damage, tintColor = null) {
      if (this.enemyProjectiles.length >= MAX_ENEMY_PROJECTILES) {
        const oldest = this.enemyProjectiles[0];
        const last = this.enemyProjectiles.length - 1;
        if (last > 0) this.enemyProjectiles[0] = this.enemyProjectiles[last];
        this.enemyProjectiles.pop();
        this.releaseEnemyProjectileToPool(oldest);
      }
      const depth = Math.round(y + 28);
      let ep = this.enemyProjectilePool.pop();
      if (ep) {
        ep.x = x;
        ep.y = y;
        ep.vx = Math.cos(angle) * speed;
        ep.vy = Math.sin(angle) * speed;
        ep.damage = damage;
        ep.radius = 9;
        ep.life = 2.4;
        ep.maxLife = 2.4;
        ep.lastDepth = depth;
        ep.sprite.setPosition(x, y);
        ep.sprite.setRotation(angle);
        ep.sprite.setDepth(depth);
        if (tintColor !== null) {
          ep.sprite.setTint(tintColor).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        } else {
          ep.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
        ep.sprite.setActive(true).setVisible(true);
      } else {
        const sprite = this.add.sprite(x, y, "water_bolt");
        sprite.setOrigin(0.5, 0.5);
        sprite.setScale(0.115);
        sprite.setRotation(angle);
        sprite.setDepth(depth);
        if (tintColor !== null) {
          sprite.setTint(tintColor).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
        ep = {
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          damage,
          radius: 9,
          life: 2.4,
          maxLife: 2.4,
          lastDepth: depth,
          sprite
        };
      }
      this.enemyProjectiles.push(ep);
    }
    releaseEnemyProjectileToPool(ep) {
      ep.sprite.setActive(false).setVisible(false);
      this.enemyProjectilePool.push(ep);
    }
    updateEnemyProjectiles(dt) {
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        ep.life -= dt;
        if (ep.life <= 0) {
          this.releaseEnemyProjectileToPool(ep);
          const last = this.enemyProjectiles.length - 1;
          if (i !== last) this.enemyProjectiles[i] = this.enemyProjectiles[last];
          this.enemyProjectiles.pop();
          continue;
        }
        ep.x += ep.vx * dt;
        ep.y += ep.vy * dt;
        ep.sprite.setPosition(ep.x, ep.y);
        const depth = Math.round(ep.y + 28);
        if (depth !== ep.lastDepth) {
          ep.lastDepth = depth;
          ep.sprite.setDepth(depth);
        }
        let hit = false;
        const pdx = this.playerX - ep.x;
        const pdy = this.playerY - 10 - ep.y;
        const hitR = ep.radius + 15;
        if (pdx * pdx + pdy * pdy <= hitR * hitR) {
          this.triggerPulseWave(ep.x, ep.y, 32, 5107434);
          if (this.playerInvuln <= 0) {
            this.damagePlayer(ep.damage);
          }
          hit = true;
        }
        if (!hit) {
          for (let j = 0; j < this.obstacles.length; j++) {
            const obs = this.obstacles[j];
            if (obs.radius <= 0) continue;
            const odx = obs.x - ep.x;
            const ody = obs.y - 8 - ep.y;
            const oR = ep.radius + obs.radius * 0.7;
            if (odx * odx + ody * ody <= oR * oR) {
              this.triggerPulseWave(ep.x, ep.y, 22, 5107434);
              hit = true;
              break;
            }
          }
        }
        if (hit) {
          this.releaseEnemyProjectileToPool(ep);
          const last = this.enemyProjectiles.length - 1;
          if (i !== last) this.enemyProjectiles[i] = this.enemyProjectiles[last];
          this.enemyProjectiles.pop();
        }
      }
    }
    triggerPulseWave(x, y, maxRadius, color) {
      let pr = this.pulseRingPool.pop();
      if (!pr) {
        if (this.pulseRings.length >= MAX_PULSE_RINGS) {
          pr = this.pulseRings[0];
          const last = this.pulseRings.length - 1;
          if (last > 0) this.pulseRings[0] = this.pulseRings[last];
          this.pulseRings.pop();
        } else {
          const circle = this.add.circle(x, y, 12, color, 0.24);
          circle.setStrokeStyle(3, color, 0.9);
          pr = {
            circle,
            x,
            y,
            maxRadius,
            life: 0.32,
            maxLife: 0.32,
            color
          };
        }
      }
      pr.x = x;
      pr.y = y;
      pr.maxRadius = maxRadius;
      pr.life = 0.32;
      pr.maxLife = 0.32;
      pr.color = color;
      pr.circle.setPosition(x, y);
      pr.circle.setRadius(12);
      pr.circle.setFillStyle(color, 0.24);
      pr.circle.setStrokeStyle(3, color, 0.9);
      pr.circle.setAlpha(0.75);
      pr.circle.setDepth(Math.round(y + 5));
      pr.circle.setActive(true).setVisible(true);
      this.pulseRings.push(pr);
    }
    releasePulseRingToPool(pr) {
      pr.circle.setActive(false).setVisible(false);
      this.pulseRingPool.push(pr);
    }
    updateProjectiles(dt) {
      const grid = this.enemyGrid;
      const cols = grid.cols;
      const cellHead = grid.cellHead;
      const next = grid.next;
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.releaseProjectileToPool(p);
          const last = this.projectiles.length - 1;
          if (i !== last) this.projectiles[i] = this.projectiles[last];
          this.projectiles.pop();
          continue;
        }
        if (p.kind === "axe") {
          const progress = 1 - p.life / p.maxLife;
          if (progress > 0.42) {
            const toPlayerX = this.playerX - p.x;
            const toPlayerY = this.playerY - 12 - p.y;
            const d = Math.hypot(toPlayerX, toPlayerY) || 1;
            p.vx += toPlayerX / d * 1100 * dt;
            p.vy += toPlayerY / d * 1100 * dt;
          }
          p.sprite.rotation += 13 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.sprite.setPosition(p.x, p.y);
        const depth = Math.round(p.y + 30);
        if (depth !== p.lastDepth) {
          p.lastDepth = depth;
          p.sprite.setDepth(depth);
        }
        const qR = p.radius + MAX_ENEMY_RADIUS;
        const minCx = grid.cellCoord(p.x - qR);
        const maxCx = grid.cellCoord(p.x + qR);
        const minCy = grid.cellCoord(p.y + 10 - qR);
        const maxCy = grid.cellCoord(p.y + 10 + qR);
        let consumed = false;
        for (let cy = minCy; cy <= maxCy && !consumed; cy++) {
          const rowOff = cy * cols;
          for (let cx = minCx; cx <= maxCx && !consumed; cx++) {
            let idx = cellHead[rowOff + cx];
            while (idx !== -1) {
              const e = this.enemies[idx];
              idx = next[idx];
              if (!e.active || p.hitIds.has(e.id)) continue;
              const dx = e.x - p.x;
              const dy = e.y - 10 - p.y;
              const hitR = p.radius + e.radius;
              if (dx * dx + dy * dy <= hitR * hitR) {
                p.hitIds.add(e.id);
                const vLen = Math.hypot(p.vx, p.vy) || 1;
                if (p.kind === "fireball") {
                  this.triggerPulseWave(p.x, p.y, p.aoeRadius, 16742178);
                  const aoeQueryR = p.aoeRadius + MAX_ENEMY_RADIUS;
                  const aMinCx = grid.cellCoord(p.x - aoeQueryR);
                  const aMaxCx = grid.cellCoord(p.x + aoeQueryR);
                  const aMinCy = grid.cellCoord(p.y - aoeQueryR);
                  const aMaxCy = grid.cellCoord(p.y + aoeQueryR);
                  for (let acy = aMinCy; acy <= aMaxCy; acy++) {
                    const aRowOff = acy * cols;
                    for (let acx = aMinCx; acx <= aMaxCx; acx++) {
                      let aIdx = cellHead[aRowOff + acx];
                      while (aIdx !== -1) {
                        const target = this.enemies[aIdx];
                        aIdx = next[aIdx];
                        if (!target.active) continue;
                        const adx = target.x - p.x;
                        const ady = target.y - p.y;
                        const aHitR = p.aoeRadius + target.radius;
                        const ad2 = adx * adx + ady * ady;
                        if (ad2 <= aHitR * aHitR) {
                          const ad = Math.sqrt(ad2) || 1;
                          this.damageEnemy(target, p.damage, adx / ad, ady / ad, 160);
                        }
                      }
                    }
                  }
                  consumed = true;
                  break;
                } else {
                  this.damageEnemy(e, p.damage, p.vx / vLen, p.vy / vLen, 130);
                  p.pierce -= 1;
                  if (p.pierce <= 0) {
                    consumed = true;
                    break;
                  }
                }
              }
            }
          }
        }
        if (consumed) {
          this.releaseProjectileToPool(p);
          const last = this.projectiles.length - 1;
          if (i !== last) this.projectiles[i] = this.projectiles[last];
          this.projectiles.pop();
        }
      }
    }
    damageEnemy(enemy, amount, dirX, dirY, knockStrength) {
      if (!enemy.active) return;
      const dmg = Math.max(1, Math.round(amount));
      enemy.hp -= dmg;
      enemy.flashTimer = 0.09;
      enemy.sprite.setTint(16777215).setTintMode(import_phaser.default.TintModes.FILL);
      const knockResist = enemy.isBoss ? 0.14 : enemy.kind === "skeleton" ? 0.35 : 1;
      enemy.knockVx = dirX * knockStrength * knockResist;
      enemy.knockVy = dirY * knockStrength * knockResist;
      if (!enemy.isBoss) {
        enemy.hpBg.setVisible(true);
        enemy.hpFill.setVisible(true);
        enemy.hpFill.width = 28 * Math.max(0, enemy.hp / Math.max(1, enemy.maxHp));
      }
      this.spawnFloatingNumber(enemy.x, enemy.y - 26, String(dmg), dmg >= 35 ? "#ffe8a3" : "#ffffff", 0.95);
      this.audio.playSfx("hit", 40);
      if (enemy.hp <= 0) {
        this.killEnemy(enemy);
      }
    }
    killEnemy(enemy) {
      if (!enemy.active) return;
      this.kills += 1;
      const gainedScore = Math.round(enemy.scoreValue * this.stats.greedMult);
      this.score += gainedScore;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.isNewRecord = true;
      }
      if (enemy.isBoss) {
        this.spawnFloatingNumber(enemy.x, enemy.y - 62, `+${gainedScore}\u5206`, "#ffe875", 1.45);
        this.triggerPulseWave(enemy.x, enemy.y, 140, 16765516);
        this.cameras.main.shake(180, 8e-3);
        for (let i = 0; i < 6; i++) {
          const ang = i / 6 * Math.PI * 2;
          this.spawnPickup("gem_purple", enemy.x + Math.cos(ang) * 28, enemy.y + Math.sin(ang) * 28, 12);
        }
        for (let i = 0; i < 6; i++) {
          const ang = i / 6 * Math.PI * 2 + 0.3;
          this.spawnPickup("coin", enemy.x + Math.cos(ang) * 44, enemy.y + Math.sin(ang) * 44, 5);
        }
        this.ui.showWaveBanner(`\u51FB\u6740 ${this.getBossName(enemy.bossTier)}`, false);
      } else {
        this.spawnFloatingNumber(enemy.x, enemy.y - 44, `+${gainedScore}\u5206`, "#ffd24c", 1.12);
        const gemKind = enemy.kind === "skeleton" ? "gem_purple" : enemy.kind === "goblin" || enemy.kind === "water_spirit" || enemy.kind === "caster" ? "gem_green" : "gem_blue";
        this.spawnPickup(gemKind, enemy.x, enemy.y, enemy.xpValue);
        if (Math.random() < enemy.goldChance) {
          this.spawnPickup("coin", enemy.x + (Math.random() - 0.5) * 22, enemy.y + (Math.random() - 0.5) * 22, 1);
        }
      }
      this.releaseEnemyToPool(enemy);
      this.enemiesDirty = true;
    }
    updateEnemies(dt) {
      const cam = this.cameras.main;
      const halfDiag = Math.hypot(cam.width || 960, cam.height || 640) * 0.56;
      const despawnDist = Math.max(760, halfDiag + 320);
      const despawnDistSq = despawnDist * despawnDist;
      const activeBatch = this.simFrame & 1;
      const grid = this.enemyGrid;
      const cols = grid.cols;
      const cellHead = grid.cellHead;
      const next = grid.next;
      const count = this.enemies.length;
      for (let i = 0; i < count; i++) {
        const e = this.enemies[i];
        if (!e.active) continue;
        const dx = this.playerX - e.x;
        const dy = this.playerY - e.y;
        const d2 = dx * dx + dy * dy;
        if (!e.isBoss && d2 > despawnDistSq) {
          this.releaseEnemyToPool(e);
          this.enemiesDirty = true;
          continue;
        }
        if (e.flashTimer > 0) {
          e.flashTimer = Math.max(0, e.flashTimer - dt);
          if (e.flashTimer === 0) {
            if (e.baseTint !== null) {
              e.sprite.setTint(e.baseTint).setTintMode(import_phaser.default.TintModes.MULTIPLY);
            } else {
              e.sprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
            }
          }
        }
        if (e.isRanged) {
          e.attackCooldown -= dt;
          const maxRange = e.isAquatic ? 420 : 390;
          if (e.attackCooldown <= 0 && d2 <= maxRange * maxRange) {
            e.attackCooldown = Math.max(1.6, (e.isAquatic ? 2.45 : 2.55) - this.wave * 0.05);
            const aimAngle = Math.atan2(this.playerY - 10 - (e.y - 6), this.playerX - e.x);
            const boltSpeed = e.isAquatic ? 235 : 225;
            const boltTint = e.isAquatic ? null : 14187263;
            this.spawnEnemyProjectile(e.x, e.y - 6, aimAngle, boltSpeed, e.damage, boltTint);
            this.audio.playSfx("water_bolt", 160);
          }
        } else if (e.isBoss) {
          e.attackCooldown -= dt;
          if (e.attackCooldown <= 0 && d2 <= 450 * 450) {
            e.attackCooldown = Math.max(4.2, 5.8 - e.bossTier * 0.4);
            const baseAng = Math.atan2(this.playerY - 10 - (e.y - 12), this.playerX - e.x);
            const boltCount = e.bossTier >= 2 ? 6 : 4;
            const spread = 0.24;
            const volleyDmg = Math.max(12, Math.round(e.damage * 0.72));
            for (let b = 0; b < boltCount; b++) {
              const offset = (b - (boltCount - 1) / 2) * spread;
              this.spawnEnemyProjectile(e.x, e.y - 12, baseAng + offset, 250, volleyDmg, 16747563);
            }
            this.triggerPulseWave(e.x, e.y - 8, 68, 16747563);
            this.audio.playSfx("fire", 200);
          }
        }
        if (e.isBoss || e.aiBatch === activeBatch) {
          const dist = Math.sqrt(d2) || 1;
          const nx = dx / dist;
          const ny = dy / dist;
          let speedMult = 1;
          let moveDirX = nx;
          let moveDirY = ny;
          if (e.isRanged) {
            const tangX = -ny * e.strafeDir;
            const tangY = nx * e.strafeDir;
            const farDist = e.isAquatic ? 310 : 300;
            const nearDist = e.isAquatic ? 165 : 185;
            if (dist > farDist) {
              moveDirX = nx * 0.85 + tangX * 0.35;
              moveDirY = ny * 0.85 + tangY * 0.35;
            } else if (dist < nearDist) {
              moveDirX = -nx * 0.6 + tangX * 0.75;
              moveDirY = -ny * 0.6 + tangY * 0.75;
            } else {
              moveDirX = tangX * 0.9 + nx * 0.1;
              moveDirY = tangY * 0.9 + ny * 0.1;
            }
            const mLen = Math.hypot(moveDirX, moveDirY) || 1;
            moveDirX /= mLen;
            moveDirY /= mLen;
          } else if (e.isBoss) {
            e.dashCooldown -= dt;
            if (e.dashCooldown <= 0 && dist < 340) {
              e.dashTimer = 0.55;
              e.dashCooldown = 5.2;
              this.triggerPulseWave(e.x, e.y, 78, 16734751);
            }
            if (e.dashTimer > 0) {
              e.dashTimer -= dt;
              speedMult = 2.05;
            }
          }
          let sepX = 0;
          let sepY = 0;
          const ecx = grid.cellCoord(e.x);
          const ecy = grid.cellCoord(e.y);
          const minCx = Math.max(0, ecx - 1);
          const maxCx = Math.min(cols - 1, ecx + 1);
          const minCy = Math.max(0, ecy - 1);
          const maxCy = Math.min(cols - 1, ecy + 1);
          for (let cy = minCy; cy <= maxCy; cy++) {
            const rowOff = cy * cols;
            for (let cx = minCx; cx <= maxCx; cx++) {
              let idx = cellHead[rowOff + cx];
              while (idx !== -1) {
                const o = this.enemies[idx];
                idx = next[idx];
                if (o === e || !o.active) continue;
                const sdx = e.x - o.x;
                const sdy = e.y - o.y;
                const minSep = e.radius + o.radius;
                const sd2 = sdx * sdx + sdy * sdy;
                if (sd2 < minSep * minSep && sd2 > 0.01) {
                  const sd = Math.sqrt(sd2);
                  const push = (minSep - sd) / minSep * 95;
                  sepX += sdx / sd * push;
                  sepY += sdy / sd * push;
                }
              }
            }
          }
          e.vx = moveDirX * e.speed * speedMult + sepX * 0.65;
          e.vy = moveDirY * e.speed * speedMult + sepY * 0.65;
          e.sprite.setFlipX(nx < 0);
        }
        const knockDecay = Math.pow(0.03, dt);
        e.knockVx *= knockDecay;
        e.knockVy *= knockDecay;
        e.x += (e.vx + e.knockVx) * dt;
        e.y += (e.vy + e.knockVy) * dt;
        e.x = import_phaser.default.Math.Clamp(e.x, 60, WORLD_SIZE - 60);
        e.y = import_phaser.default.Math.Clamp(e.y, 60, WORLD_SIZE - 60);
        if (!e.isFlying) {
          this.tempPos.x = e.x;
          this.tempPos.y = e.y;
          this.terrain.resolveTerrainCollision(this.tempPos, e.radius * 0.78, e.isAquatic);
          if (e.isAquatic) {
            const pushedSq = (this.tempPos.x - e.x) * (this.tempPos.x - e.x) + (this.tempPos.y - e.y) * (this.tempPos.y - e.y);
            if (pushedSq > 4) {
              e.strafeDir *= -1;
            }
          }
          e.x = this.tempPos.x;
          e.y = this.tempPos.y;
        }
        e.sprite.setPosition(e.x, e.y);
        const depthY = Math.round(e.y);
        if (depthY !== e.lastDepth) {
          e.lastDepth = depthY;
          e.sprite.setDepth(depthY);
        }
        if (e.aura) {
          e.aura.setPosition(e.x, e.y - 14);
          e.aura.setDepth(depthY - 2);
          const pulse = 1 + Math.sin(this.simFrame * 0.12) * 0.08;
          e.aura.setScale(pulse);
        }
        if (e.bossCrown) {
          e.bossCrown.setPosition(e.x, e.y - 88);
        }
        if (!e.isBoss && e.hpBg.visible) {
          e.hpBg.setPosition(e.x, e.y - 38);
          e.hpFill.setPosition(e.x - 14, e.y - 38);
        }
      }
      if (this.playerInvuln <= 0) {
        const pcx = grid.cellCoord(this.playerX);
        const pcy = grid.cellCoord(this.playerY);
        const minCx = Math.max(0, pcx - 1);
        const maxCx = Math.min(cols - 1, pcx + 1);
        const minCy = Math.max(0, pcy - 1);
        const maxCy = Math.min(cols - 1, pcy + 1);
        let hit = false;
        for (let cy = minCy; cy <= maxCy && !hit; cy++) {
          const rowOff = cy * cols;
          for (let cx = minCx; cx <= maxCx && !hit; cx++) {
            let idx = cellHead[rowOff + cx];
            while (idx !== -1) {
              const e = this.enemies[idx];
              idx = next[idx];
              if (!e.active) continue;
              const dx = this.playerX - e.x;
              const dy = this.playerY - e.y;
              const hitR = e.radius + 16;
              if (dx * dx + dy * dy < hitR * hitR) {
                this.damagePlayer(e.damage);
                hit = true;
                break;
              }
            }
          }
        }
      }
    }
    damagePlayer(amount) {
      this.stats.hp = Math.max(0, this.stats.hp - amount);
      this.playerInvuln = 0.55;
      this.playerHitFlash = 0.14;
      this.playerSprite.setTint(16729173).setTintMode(import_phaser.default.TintModes.FILL);
      this.cameras.main.shake(110, 6e-3);
      this.ui.triggerDamageFlash();
      this.spawnFloatingNumber(this.playerX, this.playerY - 36, `-${amount}`, "#ff4d5a", 1.15);
      this.audio.playSfx("hurt", 120);
      if (this.stats.hp <= 0) {
        this.triggerGameOver();
      } else {
        this.pushHud(true);
      }
    }
    triggerGameOver() {
      this.screenState = "gameover";
      this.audio.setBgmDuck(true);
      this.audio.playSfx("gameover", 0);
      if (this.score > this.prevHighScore) {
        this.isNewRecord = true;
        this.highScore = this.score;
      }
      void saveHighScore(this.highScore);
      this.pushHud(true);
    }
    spawnPickup(kind, x, y, value) {
      if (this.pickups.length >= MAX_ACTIVE_PICKUPS) {
        const oldest = this.pickups[0];
        const last = this.pickups.length - 1;
        if (last > 0) this.pickups[0] = this.pickups[last];
        this.pickups.pop();
        this.releasePickupToPool(oldest);
      }
      const frame = kind === "gem_blue" ? 0 : kind === "gem_green" ? 1 : kind === "gem_purple" ? 2 : 3;
      const scale = kind === "gem_purple" ? 0.11 : 0.088;
      const depth = Math.round(y - 2);
      let driftToShore = false;
      let shoreX = x;
      let shoreY = y;
      if (this.terrain.isWaterAt(x, y)) {
        const shore = this.terrain.findNearestShore(x, y, 7);
        if (shore) {
          driftToShore = true;
          shoreX = shore.x;
          shoreY = shore.y;
        }
      }
      let pk = this.pickupPool.pop();
      if (pk) {
        pk.kind = kind;
        pk.x = x;
        pk.y = y;
        pk.value = value;
        pk.magnetized = false;
        pk.driftToShore = driftToShore;
        pk.shoreX = shoreX;
        pk.shoreY = shoreY;
        pk.bobPhase = Math.random() * Math.PI * 2;
        pk.sprite.setFrame(frame);
        pk.sprite.setScale(scale);
        pk.sprite.setPosition(x, y);
        pk.sprite.setDepth(depth);
        pk.sprite.setActive(true).setVisible(true);
      } else {
        const sprite = this.add.sprite(x, y, "pickups_sheet", frame);
        sprite.setOrigin(0.5, 0.5);
        sprite.setScale(scale);
        sprite.setDepth(depth);
        pk = {
          kind,
          x,
          y,
          value,
          magnetized: false,
          driftToShore,
          shoreX,
          shoreY,
          bobPhase: Math.random() * Math.PI * 2,
          sprite
        };
      }
      this.pickups.push(pk);
    }
    releasePickupToPool(pk) {
      pk.sprite.setActive(false).setVisible(false);
      this.pickupPool.push(pk);
    }
    updatePickups(dt) {
      const rangeSq = this.stats.pickupRange * this.stats.pickupRange;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        const dx = this.playerX - pk.x;
        const dy = this.playerY - 10 - pk.y;
        const d2 = dx * dx + dy * dy;
        if (d2 <= rangeSq) {
          pk.magnetized = true;
          pk.driftToShore = false;
        }
        if (pk.magnetized) {
          const d = Math.sqrt(d2) || 1;
          const speed = 460;
          pk.x += dx / d * speed * dt;
          pk.y += dy / d * speed * dt;
          pk.sprite.setDepth(Math.round(pk.y - 2));
        } else if (pk.driftToShore) {
          const sdx = pk.shoreX - pk.x;
          const sdy = pk.shoreY - pk.y;
          const sd2 = sdx * sdx + sdy * sdy;
          if (sd2 <= 14 * 14 || !this.terrain.isWaterAt(pk.x, pk.y)) {
            pk.driftToShore = false;
          } else {
            const sd = Math.sqrt(sd2) || 1;
            const driftSpeed = 72;
            pk.x += sdx / sd * driftSpeed * dt;
            pk.y += sdy / sd * driftSpeed * dt;
            pk.sprite.setDepth(Math.round(pk.y - 2));
          }
        }
        if (d2 <= 24 * 24) {
          const last = this.pickups.length - 1;
          if (i !== last) this.pickups[i] = this.pickups[last];
          this.pickups.pop();
          this.releasePickupToPool(pk);
          if (pk.kind === "coin") {
            const gained = Math.max(1, Math.round(pk.value * this.stats.greedMult));
            this.gold += gained;
            this.score += gained * 10;
            if (this.score > this.highScore) {
              this.highScore = this.score;
              this.isNewRecord = true;
            }
            this.audio.playSfx("coin", 50);
          } else {
            this.gainXp(pk.value);
            this.audio.playSfx("gem", 45);
          }
          continue;
        }
        if (d2 < 900 * 900) {
          pk.bobPhase += dt * 4.5;
          pk.sprite.setPosition(pk.x, pk.y + Math.sin(pk.bobPhase) * 2.5);
        }
      }
    }
    gainXp(amount) {
      this.xp += amount;
      if (this.xp >= this.xpToNext) {
        this.xp -= this.xpToNext;
        this.level += 1;
        this.xpToNext = Math.round(10 + this.level * 7 + Math.pow(this.level, 1.35) * 2.5);
        this.triggerLevelUp();
      }
    }
    triggerLevelUp() {
      this.screenState = "levelup";
      this.audio.setBgmDuck(true);
      this.audio.playSfx("levelup", 100);
      this.triggerPulseWave(this.playerX, this.playerY, 150, 5825127);
      const eligible = UPGRADE_POOL.filter(
        (u) => (this.upgradeLevels.get(u.id) ?? 0) < u.maxLevel
      );
      const shuffled = [...eligible].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, 3).map((option) => ({
        option,
        currentLevel: this.upgradeLevels.get(option.id) ?? 0
      }));
      this.ui.showLevelUpChoices(picked);
      this.pushHud(true);
    }
    spawnFloatingNumber(x, y, label, color, scale = 1) {
      let ft = this.floatingTextPool.pop();
      if (!ft) {
        if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) {
          ft = this.floatingTexts[0];
          const last = this.floatingTexts.length - 1;
          if (last > 0) this.floatingTexts[0] = this.floatingTexts[last];
          this.floatingTexts.pop();
        } else {
          const text = this.add.text(x, y, label, {
            fontFamily: 'Silkscreen, "Noto Sans SC", monospace',
            fontSize: "15px",
            fontStyle: "bold",
            color,
            stroke: "#000000",
            strokeThickness: 3
          });
          text.setOrigin(0.5, 0.5);
          text.setDepth(10002);
          ft = {
            text,
            vy: -38,
            life: 0.6,
            maxLife: 0.6,
            lastLabel: label,
            lastColor: color,
            lastScale: scale
          };
          text.setScale(scale);
        }
      }
      ft.vy = scale > 1.05 ? -44 : -36;
      ft.life = scale > 1.05 ? 0.72 : 0.5;
      ft.maxLife = ft.life;
      if (ft.lastLabel !== label) {
        ft.lastLabel = label;
        ft.text.setText(label);
      }
      if (ft.lastColor !== color) {
        ft.lastColor = color;
        ft.text.setColor(color);
      }
      if (ft.lastScale !== scale) {
        ft.lastScale = scale;
        ft.text.setScale(scale);
      }
      ft.text.setPosition(x, y);
      ft.text.setAlpha(1);
      ft.text.setActive(true).setVisible(true);
      this.floatingTexts.push(ft);
    }
    releaseFloatingTextToPool(ft) {
      ft.text.setActive(false).setVisible(false);
      this.floatingTextPool.push(ft);
    }
    updateEffects(dt) {
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.life -= dt;
        if (ft.life <= 0) {
          this.releaseFloatingTextToPool(ft);
          const last = this.floatingTexts.length - 1;
          if (i !== last) this.floatingTexts[i] = this.floatingTexts[last];
          this.floatingTexts.pop();
          continue;
        }
        ft.text.y += ft.vy * dt;
        ft.text.setAlpha(Math.min(1, ft.life / ft.maxLife * 1.4));
      }
      for (let i = this.pulseRings.length - 1; i >= 0; i--) {
        const pr = this.pulseRings[i];
        pr.life -= dt;
        if (pr.life <= 0) {
          this.releasePulseRingToPool(pr);
          const last = this.pulseRings.length - 1;
          if (i !== last) this.pulseRings[i] = this.pulseRings[last];
          this.pulseRings.pop();
          continue;
        }
        const t = 1 - pr.life / pr.maxLife;
        const radius = 14 + (pr.maxRadius - 14) * t;
        pr.circle.setRadius(radius);
        pr.circle.setAlpha((1 - t) * 0.75);
      }
    }
    drawJoystickOverlay() {
      if (!this.joyActive || this.screenState !== "playing") {
        if (this.joyDrawn) {
          this.joyGfx.clear();
          this.joyDrawn = false;
        }
        return;
      }
      this.joyGfx.clear();
      this.joyDrawn = true;
      const maxR = 48;
      const dx = this.joyCurrX - this.joyOriginX;
      const dy = this.joyCurrY - this.joyOriginY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(maxR, dist);
      const knobX = dist > 0.01 ? this.joyOriginX + dx / dist * clamped : this.joyOriginX;
      const knobY = dist > 0.01 ? this.joyOriginY + dy / dist * clamped : this.joyOriginY;
      this.joyGfx.lineStyle(3, 16765516, 0.75);
      this.joyGfx.fillStyle(1314845, 0.35);
      this.joyGfx.fillCircle(this.joyOriginX, this.joyOriginY, maxR);
      this.joyGfx.strokeCircle(this.joyOriginX, this.joyOriginY, maxR);
      this.joyGfx.lineStyle(2, 5107434, 0.9);
      this.joyGfx.fillStyle(16765516, 0.85);
      this.joyGfx.fillCircle(knobX, knobY, 18);
      this.joyGfx.strokeCircle(knobX, knobY, 18);
    }
    getActiveBoss() {
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.active && e.isBoss && e.hp > 0) {
          return { name: this.getBossName(e.bossTier), hp: e.hp, maxHp: e.maxHp };
        }
      }
      return null;
    }
    getTerrainLabel(t) {
      switch (t) {
        case 1 /* ROAD */:
          return "road";
        case 2 /* WATER */:
          return "water";
        case 3 /* BRIDGE */:
          return "bridge";
        default:
          return "land";
      }
    }
    getSnapshot() {
      return {
        screen: this.screenState,
        hp: this.stats ? this.stats.hp : 100,
        maxHp: this.stats ? this.stats.maxHp : 100,
        xp: this.xp,
        xpToNext: this.xpToNext,
        level: this.level,
        wave: this.wave,
        waveTimeLeft: Math.max(0, this.waveTimer),
        kills: this.kills,
        gold: this.gold,
        score: this.score,
        highScore: this.highScore,
        isNewRecord: this.isNewRecord,
        onRoad: this.terrain.isRoadOrBridgeAt(this.playerX, this.playerY),
        boss: this.getActiveBoss()
      };
    }
    getDebugState() {
      const snap = this.getSnapshot();
      let waterSpiritsCount = 0;
      let castersCount = 0;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (!e.active) continue;
        if (e.kind === "water_spirit") waterSpiritsCount++;
        else if (e.kind === "caster") castersCount++;
      }
      const t = this.terrain.getTerrainAt(this.playerX, this.playerY);
      return {
        screen: snap.screen,
        score: snap.score,
        highScore: snap.highScore,
        wave: snap.wave,
        level: snap.level,
        kills: snap.kills,
        gold: snap.gold,
        lives: snap.hp > 0 ? 1 : 0,
        hp: Math.ceil(snap.hp),
        maxHp: Math.ceil(snap.maxHp),
        player: { x: Math.round(this.playerX), y: Math.round(this.playerY) },
        terrain: this.getTerrainLabel(t),
        onRoadBoost: snap.onRoad,
        enemiesCount: this.enemies.length,
        waterSpiritsCount,
        castersCount,
        enemyProjectilesCount: this.enemyProjectiles.length,
        bossActive: snap.boss !== null
      };
    }
    pushHud(force) {
      if (!this.ui) return;
      if (force || this.lastHudPush === 0) {
        this.ui.renderSnapshot(this.getSnapshot());
      }
    }
  };

  // src/icons.ts
  var OUTLINE = "#110c18";
  function compilePixelGrid(grid, palette) {
    const rects = [];
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        if (ch === "." || ch === " ") {
          x++;
          continue;
        }
        let run = 1;
        while (x + run < row.length && row[x + run] === ch) {
          run++;
        }
        const fill = ch === "k" ? OUTLINE : palette[ch];
        if (fill) {
          rects.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${fill}"/>`);
        }
        x += run;
      }
    }
    return `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects.join("")}</svg>`;
  }
  var ICON_SWORD = compilePixelGrid(
    [
      "...........kkkk.",
      "..........kwwwk.",
      ".........kwwssk.",
      "........kwwssdk.",
      ".......kwwssdk..",
      "......kwwssdk...",
      ".....kwwssdk....",
      "..kkkwwssdk.....",
      ".kgggwssdk......",
      "..kgggsdk.......",
      "...kgggk........",
      "..krrkggk.......",
      ".krrk..kggk.....",
      ".kggk...kk......",
      ".kggk...........",
      "..kk............"
    ],
    {
      w: "#ffffff",
      s: "#c8d6e8",
      d: "#7689a8",
      g: "#ffd24c",
      r: "#b84a27"
    }
  );
  var ICON_FIREBALL = compilePixelGrid(
    [
      ".......kk.......",
      "......krrk......",
      ".....krork......",
      "....kroork.k....",
      "...krooyrkkrk...",
      "..krooyyroork...",
      "..kroyyyyoork...",
      ".kroyywwyyork...",
      ".kroywwwwyyrk...",
      ".kroywwwwyyrk...",
      ".krooywwyyork...",
      "..krooyyyoork...",
      "..krrooooorrk...",
      "...krrrrrrrk....",
      "....kkkkkkk.....",
      "................"
    ],
    {
      r: "#e63926",
      o: "#ff7b24",
      y: "#ffd942",
      w: "#fff9cc"
    }
  );
  var ICON_LIGHTNING = compilePixelGrid(
    [
      "........kkkkk...",
      ".......kwwwwk...",
      "......kwwyyyk...",
      ".....kwwyyyk....",
      "....kwwyyyk.....",
      "...kwwyyyk......",
      "..kwwyyyykkkk...",
      "..kwwwwwwyyyk...",
      "..kkkkkwwyyk....",
      "......kwwyk.....",
      ".....kwwyk......",
      "....kwwyk.......",
      "...kwwyk........",
      "...kzyk.........",
      "...kkk..........",
      "................"
    ],
    {
      w: "#fffbe0",
      y: "#ffd24c",
      z: "#ff961f"
    }
  );
  var ICON_SHIELD = compilePixelGrid(
    [
      "....kkkkkkkk....",
      "..kkggggggggkk..",
      ".kggccwwwwccggk.",
      ".kgcccwwwwcccgk.",
      ".kgccbbbbbbccgk.",
      ".kgcbbbwwbbbcgk.",
      ".kgcbbwwwwbbcgk.",
      ".kgcbbbwwbbbcgk.",
      "..kgcbbwwbbcgk..",
      "..kgcbbbbbbcgk..",
      "...kgcbbbbcgk...",
      "...kggcbbggk....",
      "....kggbbgk.....",
      ".....kgggk......",
      "......kkk.......",
      "................"
    ],
    {
      g: "#ffd24c",
      c: "#5ef5ff",
      b: "#2382b8",
      w: "#ffffff"
    }
  );
  var ICON_BOOTS = compilePixelGrid(
    [
      ".....kkkkk......",
      "....klllllk.....",
      ".kk.klbbblk.....",
      "kwwkklbbblk.....",
      "kccwkklbblk.....",
      ".kccwkklblk.....",
      "..kccwklllk.....",
      "...kkkklbbkkk...",
      "....kllbbbbllk..",
      "....klbbbbbbblk.",
      "....klbbbbbbblk.",
      "...kddddddddddk.",
      "...kddddddddddk.",
      "....kkkkkkkkkk..",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      c: "#4deeea",
      l: "#e09145",
      b: "#a85a24",
      d: "#4f2c16"
    }
  );
  var ICON_MAGNET = compilePixelGrid(
    [
      "......k..k......",
      ".....kykkyk.....",
      "..kkkk....kkkk..",
      ".kwwwk....kwwwk.",
      ".ksssk....ksssk.",
      ".krrrk....kbbbk.",
      ".krrrk....kbbbk.",
      ".krrrk....kbbbk.",
      ".krrrk....kbbbk.",
      ".krrrk....kbbbk.",
      "..krrkkkkkkbbk..",
      "..krrrppppbbbk..",
      "...krrppppbbk...",
      "....kkkkkkkk....",
      "................",
      "................"
    ],
    {
      y: "#ffd24c",
      w: "#ffffff",
      s: "#b8c4d9",
      r: "#ff4255",
      b: "#3b9eff",
      p: "#8c52ff"
    }
  );
  var ICON_HEART = compilePixelGrid(
    [
      "................",
      "..kkkk....kkkk..",
      ".krrrrk..krrrrk.",
      "krwwrrrkkrddrrrk",
      "krwwrrrrrrrrdrrk",
      "krwrrrrrrrrddrrk",
      "krrrrrrrrrrddrrk",
      "krrrrrrrrrdddrrk",
      ".krrrrrrrrddddk.",
      "..krrrrrrddddk..",
      "...krrrrddddk...",
      "....krrddddk....",
      ".....krdddk.....",
      "......kddk......",
      ".......kk.......",
      "................"
    ],
    {
      w: "#ffc2cc",
      r: "#ff3859",
      d: "#bd1334"
    }
  );
  var ICON_CRIT_STAR = compilePixelGrid(
    [
      ".......kk.......",
      "......kppk......",
      "..kk..kpyk..kk..",
      ".kppk.kyyk.kppk.",
      "..kpykkyykkypk..",
      "...kpyyyyyypk...",
      ".kkkpywwwwypkkk.",
      "kppyywwwwwwyyppk",
      ".kkkpywwwwypkkk.",
      "...kpyyyyyypk...",
      "..kpykkyykkypk..",
      ".kppk.kyyk.kppk.",
      "..kk..kpyk..kk..",
      "......kppk......",
      ".......kk.......",
      "................"
    ],
    {
      p: "#c57bff",
      y: "#ffd24c",
      w: "#ffffff"
    }
  );
  var ICON_MULTISHOT = compilePixelGrid(
    [
      "..........kkk...",
      ".........kwwck..",
      "....kkkkkkwwcck.",
      "...kcccccccccwk.",
      "....kkkkkkwwcck.",
      "...........kkk..",
      "...........kkk..",
      "..........kwwgk.",
      ".kkkkkkkkkkwwggk",
      "kgggggggggggggwk",
      ".kkkkkkkkkkwwggk",
      "...........kkk..",
      "....kkkkkkwwcck.",
      "...kcccccccccwk.",
      "....kkkkkkwwcck.",
      "..........kkk..."
    ],
    {
      w: "#ffffff",
      g: "#58e267",
      c: "#4deeea"
    }
  );
  var ICON_AXE = compilePixelGrid(
    [
      "......kkkk......",
      "..kkk.kggk.kkk..",
      ".kwwskkbbkkswwk.",
      "kwwssskbbkssswwk",
      "kwwssskbbkssswwk",
      "kwwssskbbkssswwk",
      "kwwdddkbbkdddwwk",
      ".kdddkkbbkkdddk.",
      "..kkk.kbbk.kkk..",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      "......kbbk......",
      ".....kggggk.....",
      "......kkkk......",
      "................"
    ],
    {
      w: "#ffffff",
      s: "#c8d6e8",
      d: "#7689a8",
      b: "#a85a24",
      g: "#ffd24c"
    }
  );
  var ICON_COIN = compilePixelGrid(
    [
      "................",
      "....kkkkkkkk....",
      "..kkggggggggkk..",
      ".kggyywwwwyyggk.",
      ".kgyywwggyyggok.",
      "kggywggyyggyyook",
      "kggwggyyggyyoook",
      "kggggyyggyyooook",
      "kgggyyggyyoooook",
      "kggyyggyyooooook",
      ".kgggyyoooooook.",
      ".kggooooooooook.",
      "..kkooooooookk..",
      "....kkkkkkkk....",
      "................",
      "................"
    ],
    {
      w: "#fff9cc",
      y: "#ffe45e",
      g: "#ffd24c",
      o: "#d98a16"
    }
  );
  var ICON_CROSSBOW = compilePixelGrid(
    [
      ".........kkk....",
      "........kggk....",
      ".......kggk.kk..",
      "......kggk.kcck.",
      ".....kggk.kwwcck",
      "....kggk.kcckk..",
      "..kkbggkkcck....",
      ".kbbbggcckk.....",
      ".kbbbbbggk......",
      "..kkbbbgggk.....",
      "....kbbkgggk....",
      "...kbbk..kggk...",
      "..kbbk....kkk...",
      "..kkk...........",
      "................",
      "................"
    ],
    {
      g: "#ffd24c",
      b: "#a85a24",
      c: "#4deeea",
      w: "#ffffff"
    }
  );
  var ICON_FLAG = compilePixelGrid(
    [
      "..kkk...........",
      "..kgk...........",
      "..kskkkkk.......",
      "..ksrrrrrkkk....",
      "..ksrwwrrrrrkk..",
      "..ksrrrrrrrrrrk.",
      "..ksrrrrddddrrk.",
      "..ksrrddddddrk..",
      "..ksrdddddkkk...",
      "..ksdkkkkk......",
      "..ksk...........",
      "..ksk...........",
      "..ksk...........",
      ".ksssk..........",
      ".kkkkk..........",
      "................"
    ],
    {
      g: "#ffd24c",
      s: "#c8d6e8",
      w: "#ffe082",
      r: "#ff9d3b",
      d: "#e04826"
    }
  );
  var ICON_STAR = compilePixelGrid(
    [
      ".......kk.......",
      "......kyyk......",
      "......kwwk......",
      ".....kwwyyk.....",
      ".kkkkkwwyykkkkk.",
      "kwwwwyyyyyyyyyok",
      ".kyyyyyyyyyyyok.",
      "..kyyyyyyyyyok..",
      "...kyyyyyyyok...",
      "...kyyyyyyyok...",
      "..kyyyyokyyyok..",
      "..kyyyk..kyyok..",
      ".kyyyk....kyyok.",
      ".kkkk......kkkk.",
      "................",
      "................"
    ],
    {
      w: "#fffbe0",
      y: "#ffd24c",
      o: "#e08916"
    }
  );
  var ICON_TROPHY = compilePixelGrid(
    [
      "................",
      "...kkkkkkkkkk...",
      ".kkggwwwwyyggkk.",
      "kgkggwwyyyyggkgk",
      "kgkggwyyyyoggkgk",
      "kgkggyyyyooggkgk",
      ".kkgggyyoogggkk.",
      "...kggyooggk....",
      "....kggooggk....",
      ".....kggogk.....",
      "......kggk......",
      ".....kggggk.....",
      "...kkggggggkk...",
      "...kgoooooogk...",
      "...kkkkkkkkkk...",
      "................"
    ],
    {
      w: "#fffbe0",
      y: "#ffe45e",
      g: "#ffd24c",
      o: "#c97810"
    }
  );
  var ICON_SKULL = compilePixelGrid(
    [
      "....kkkkkkkk....",
      "..kkwwwwwwwwkk..",
      ".kwwwwwwwwwwwwk.",
      ".kwwwsssssswwwk.",
      "kwwwwwwwwwwwwwwk",
      "kwwkkkwwwwkkkwwk",
      "kwwkrkwwwwkrkwwk",
      "kwwkkkwwwwkkkwwk",
      "kwwwwwwkkwwwwwwk",
      ".kwwwwwwwwwwwwk.",
      "..kkwwwwwwwwkk..",
      "...ksswkkwssk...",
      "...ksswkkwssk...",
      "...kkkkkkkkkk...",
      "................",
      "................"
    ],
    {
      w: "#f6f3ea",
      s: "#c4bfd1",
      r: "#ff4d5a"
    }
  );
  var ICON_CROWN = compilePixelGrid(
    [
      "................",
      ".......kk.......",
      ".kk...kggk...kk.",
      "kggk..kwwk..kggk",
      "kggk.kggyyk.kggk",
      "kggykkgryykkyggk",
      "kggyyggryyggyggk",
      "kggyyyyyyyyyyggk",
      "kggycgyrrygcyggk",
      "kggyyyyyyyyyyggk",
      ".kggooooooooogk.",
      ".kggggggggggggk.",
      ".kkkkkkkkkkkkkk.",
      "................",
      "................",
      "................"
    ],
    {
      w: "#fffbe0",
      y: "#ffe45e",
      g: "#ffd24c",
      o: "#c97810",
      r: "#ff4255",
      c: "#4deeea"
    }
  );
  var ICON_GEM = compilePixelGrid(
    [
      ".....kkkkkk.....",
      "....kwwcccck....",
      "...kwwwccccck...",
      "..kwwcccccccck..",
      ".kwwccwwwwccddk.",
      ".kccccccccddddk.",
      "..kccccccddddk..",
      "...kccccddddk...",
      "....kccddddk....",
      ".....kcdddk.....",
      "......kddk......",
      ".......kk.......",
      "................",
      "................",
      "................",
      "................"
    ],
    {
      w: "#e0ffff",
      c: "#4deeea",
      d: "#1888b8"
    }
  );
  var ICON_BOSS = compilePixelGrid(
    [
      ".kk..........kk.",
      "kggk........kggk",
      "kgggk.kkkk.kgggk",
      ".kggkkrrrrkkggk.",
      "..krrrrrrrrrrk..",
      "..krrrrrrrrrrk..",
      ".krrryykryyrrrk.",
      ".krrryykryyrrrk.",
      ".krrrrrrrrrrrrk.",
      "..krrddkkddrrk..",
      "...kddddddddk...",
      "...kdkdkkdkdk...",
      "....kkkkkkkk....",
      "................",
      "................",
      "................"
    ],
    {
      g: "#ffd24c",
      r: "#ff3b3b",
      d: "#991822",
      y: "#fff066"
    }
  );
  var ICON_PLAY = compilePixelGrid(
    [
      "................",
      "...kkk..........",
      "...kggkk........",
      "...kwwggkk......",
      "...kwwggggkk....",
      "...kwwggggggkk..",
      "...kwwggggggggk.",
      "...kwwggggggggk.",
      "...kggggggggkk..",
      "...kggggggkk....",
      "...kggggkk......",
      "...kggkk........",
      "...kkk..........",
      "................",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      g: "#58e267"
    }
  );
  var ICON_PAUSE = compilePixelGrid(
    [
      "................",
      "..kkkkk..kkkkk..",
      "..kwwwk..kwwwk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..kwyyk..kwyyk..",
      "..koyyk..koyyk..",
      "..koyyk..koyyk..",
      "..kkkkk..kkkkk..",
      "................",
      "................",
      "................"
    ],
    {
      w: "#fffbe0",
      y: "#ffd24c",
      o: "#e08916"
    }
  );
  var ICON_CODEX = compilePixelGrid(
    [
      "................",
      "..kkkkkkkkkkk...",
      ".kppbbbbbbbbpk..",
      ".kppbbggggbbpk..",
      ".kppbbgwwgbbpk..",
      ".kppbbggggbbpk..",
      ".kppbbbbbbbbpk..",
      ".kppbbbbbbbbpk..",
      ".kppbbbbbbbbpk..",
      ".kppbbbbbbbbpk..",
      ".kppbbbbbbbbpk..",
      ".kppwwwwwwwwpk..",
      ".kppwwwwwwwwpk..",
      "..kkkkkkkkkkk...",
      "................",
      "................"
    ],
    {
      p: "#563980",
      b: "#8c52ff",
      g: "#ffd24c",
      w: "#f6f3ea"
    }
  );
  var ICON_RESTART = compilePixelGrid(
    [
      "................",
      "....kkkkkk......",
      "..kkcccccckk....",
      ".kccwwcccckck...",
      ".kcwkk..kkccck..",
      "kcck.....kcccck.",
      "kcck....kkkkkkkk",
      "kcck............",
      "kcck.......kk...",
      ".kcck.....kcck..",
      ".kccckkk.kccck..",
      "..kkcccccccck...",
      "....kkkkkkkk....",
      "................",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      c: "#4deeea"
    }
  );
  var ICON_SOUND_ON = compilePixelGrid(
    [
      "................",
      ".......kkk......",
      "......kwwk..kk..",
      ".....kwwsk...kck",
      "..kkkkwssk.kk.kc",
      ".ksssswssk..kc.k",
      ".ksssswssk..kc.k",
      ".ksssswssk..kc.k",
      ".ksssswssk..kc.k",
      ".ksssswssk.kk.kc",
      "..kkkkwssk...kck",
      ".....kddsk..kk..",
      "......kddk......",
      ".......kkk......",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      s: "#c8d6e8",
      d: "#7689a8",
      c: "#4deeea"
    }
  );
  var ICON_SOUND_OFF = compilePixelGrid(
    [
      "................",
      ".......kkk......",
      "......kwwk......",
      ".....kwwsk......",
      "..kkkkwssk.kk.kk",
      ".ksssswsskkrkkrk",
      ".ksssswssk.krrk.",
      ".ksssswssk..krk.",
      ".ksssswssk.krrk.",
      ".ksssswsskkrkkrk",
      "..kkkkwssk.kk.kk",
      ".....kddsk......",
      "......kddk......",
      ".......kkk......",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      s: "#c8d6e8",
      d: "#7689a8",
      r: "#ff4d5a"
    }
  );
  var ICON_CLOSE = compilePixelGrid(
    [
      "................",
      "................",
      "..kkk......kkk..",
      ".krrrk....krrrk.",
      ".krwrrk..krwrrk.",
      "..krrrk..krrrk..",
      "...krrrkkrrik...",
      "....krrrrrrk....",
      "....krrrrrrk....",
      "...krrrkrrrk....",
      "..krrrk..krrrk..",
      ".krrrk....krrrk.",
      "..kkk......kkk..",
      "................",
      "................",
      "................"
    ],
    {
      w: "#ffc2cc",
      r: "#ff4d5a",
      i: "#ff4d5a"
    }
  );
  var ICON_DPAD = compilePixelGrid(
    [
      "................",
      ".....kkkkkk.....",
      ".....kwwwwk.....",
      ".....kwggwk.....",
      ".....kggggk.....",
      ".kkkkkggggkkkkk.",
      ".kwwggggggggggk.",
      ".kwggggwwgggggk.",
      ".kgggggwwgggggk.",
      ".kggggggggggggk.",
      ".kkkkkggggkkkkk.",
      ".....kggggk.....",
      ".....kgoook.....",
      ".....kkkkkk.....",
      "................",
      "................"
    ],
    {
      w: "#fffbe0",
      g: "#ffd24c",
      o: "#c97810"
    }
  );
  var ICON_TOUCH = compilePixelGrid(
    [
      "................",
      ".....kkkkkk.....",
      "....kccwwcck....",
      "...kccwwwwcck...",
      "...kcccccccck...",
      "....kcccccck....",
      ".....kkcckk.....",
      "......kssk......",
      "......kssk......",
      "...kkksssskkk...",
      "..kssssssssssk..",
      ".kddddddddddddk.",
      ".kkkkkkkkkkkkkk.",
      "................",
      "................",
      "................"
    ],
    {
      w: "#ffffff",
      c: "#4deeea",
      s: "#c8d6e8",
      d: "#6d7a94"
    }
  );
  var ICON_AUTO = compilePixelGrid(
    [
      ".......kk.......",
      "......kggk......",
      "....kkggggkk....",
      "...kggkkkkggk...",
      "..kggk....kggk..",
      "..kgk..kk..kgk..",
      ".kggk.kwwk.kggk.",
      "kgggk.kwwk.kgggk",
      ".kggk.kwwk.kggk.",
      "..kgk..kk..kgk..",
      "..kggk....kggk..",
      "...kggkkkkggk...",
      "....kkggggkk....",
      "......kggk......",
      ".......kk.......",
      "................"
    ],
    {
      g: "#58e267",
      w: "#ffffff"
    }
  );
  var SKILL_VISUALS = {
    weapon_crossbow: { accent: "#4deeea", svg: ICON_CROSSBOW },
    attack_up: { accent: "#ff5e66", svg: ICON_SWORD },
    weapon_fire: { accent: "#ff6a2b", svg: ICON_FIREBALL },
    haste_up: { accent: "#ffd24c", svg: ICON_LIGHTNING },
    weapon_pulse: { accent: "#5ef5ff", svg: ICON_SHIELD },
    speed_up: { accent: "#4deeea", svg: ICON_BOOTS },
    magnet: { accent: "#66b2ff", svg: ICON_MAGNET },
    vitality: { accent: "#ff4d6d", svg: ICON_HEART },
    area_up: { accent: "#c57bff", svg: ICON_CRIT_STAR },
    multishot: { accent: "#58e267", svg: ICON_MULTISHOT },
    weapon_axe: { accent: "#ff9d3b", svg: ICON_AXE },
    greed: { accent: "#ffd24c", svg: ICON_COIN }
  };
  var UI_ICONS = {
    heart: ICON_HEART,
    wave: ICON_FLAG,
    level: ICON_STAR,
    score: ICON_TROPHY,
    kills: ICON_SKULL,
    gold: ICON_COIN,
    highscore: ICON_CROWN,
    xp: ICON_GEM,
    boss: ICON_BOSS,
    road: ICON_BOOTS,
    play: ICON_PLAY,
    pause: ICON_PAUSE,
    codex: ICON_CODEX,
    restart: ICON_RESTART,
    soundOn: ICON_SOUND_ON,
    soundOff: ICON_SOUND_OFF,
    close: ICON_CLOSE,
    dpad: ICON_DPAD,
    touch: ICON_TOUCH,
    auto: ICON_AUTO
  };

  // src/ui.ts
  var GameUI = class {
    constructor(audio, callbacks) {
      this.audio = audio;
      this.callbacks = callbacks;
      this.hydrateStaticIcons();
      this.buildCodexList();
      this.btnStart.addEventListener("click", () => {
        this.closeCodex();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.callbacks.onStart();
      });
      this.btnCodexTitle.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.openCodex();
      });
      this.btnCodexPause.addEventListener("click", () => {
        this.audio.playSfx("click");
        this.openCodex();
      });
      const handleCloseCodex = () => {
        this.audio.playSfx("click");
        this.closeCodex();
      };
      this.btnCodexClose.addEventListener("click", handleCloseCodex);
      this.btnCodexBack.addEventListener("click", handleCloseCodex);
      this.screenCodex.addEventListener("click", (e) => {
        if (e.target === this.screenCodex) {
          handleCloseCodex();
        }
      });
      this.btnRestart.addEventListener("click", () => {
        this.closeCodex();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.callbacks.onRestart();
      });
      this.btnRestartPause.addEventListener("click", () => {
        this.closeCodex();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.callbacks.onRestart();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.callbacks.onTogglePause();
      });
      this.btnResume.addEventListener("click", () => {
        this.closeCodex();
        this.audio.unlockAndStartBgm();
        this.audio.playSfx("click");
        this.callbacks.onTogglePause();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.updateMuteIcon(muted);
        if (!muted) this.audio.playSfx("click");
      });
      window.addEventListener("keydown", (e) => {
        if (this.codexOpen) {
          if (e.key === "Escape") {
            e.preventDefault();
            this.audio.playSfx("click");
            this.closeCodex();
          }
          return;
        }
        if (this.currentScreen === "levelup") {
          if ((e.key === "1" || e.code === "Digit1" || e.code === "Numpad1") && this.activeChoices[0]) {
            e.preventDefault();
            this.pickUpgrade(this.activeChoices[0].option.id);
          } else if ((e.key === "2" || e.code === "Digit2" || e.code === "Numpad2") && this.activeChoices[1]) {
            e.preventDefault();
            this.pickUpgrade(this.activeChoices[1].option.id);
          } else if ((e.key === "3" || e.code === "Digit3" || e.code === "Numpad3") && this.activeChoices[2]) {
            e.preventDefault();
            this.pickUpgrade(this.activeChoices[2].option.id);
          }
        } else if (this.currentScreen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.callbacks.onStart();
        } else if (this.currentScreen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("click");
          this.callbacks.onRestart();
        } else if ((e.key === "p" || e.key === "P" || e.key === "Escape") && (this.currentScreen === "playing" || this.currentScreen === "paused")) {
          e.preventDefault();
          this.audio.playSfx("click");
          this.callbacks.onTogglePause();
        } else if (e.key === "m" || e.key === "M") {
          const muted = this.audio.toggleMute();
          this.updateMuteIcon(muted);
        }
      });
    }
    audio;
    callbacks;
    damageVignette = document.getElementById("damage-vignette");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hpTrack = document.getElementById("hud-hp-track");
    hpFill = document.getElementById("hud-hp-fill");
    hpText = document.getElementById("hud-hp-text");
    xpFill = document.getElementById("hud-xp-fill");
    xpText = document.getElementById("hud-xp-text");
    waveEl = document.getElementById("hud-wave");
    waveTimerEl = document.getElementById("hud-wave-timer");
    levelEl = document.getElementById("hud-level");
    roadBuffEl = document.getElementById("hud-road-buff");
    scoreEl = document.getElementById("hud-score");
    highScoreEl = document.getElementById("hud-highscore");
    killsEl = document.getElementById("hud-kills");
    goldEl = document.getElementById("hud-gold");
    waveBanner = document.getElementById("wave-banner");
    waveBannerIcon = document.getElementById("wave-banner-icon");
    waveBannerText = document.getElementById("wave-banner-text");
    bossBarWrap = document.getElementById("boss-bar-wrap");
    bossNameEl = document.getElementById("boss-name");
    bossHpFill = document.getElementById("boss-hp-fill");
    bossHpText = document.getElementById("boss-hp-text");
    screenTitle = document.getElementById("screen-title");
    titleHighScore = document.getElementById("title-highscore");
    screenLevelUp = document.getElementById("screen-levelup");
    upgradeGrid = document.getElementById("upgrade-cards");
    screenPause = document.getElementById("screen-pause");
    pauseWave = document.getElementById("pause-wave");
    pauseKills = document.getElementById("pause-kills");
    pauseScore = document.getElementById("pause-score");
    screenCodex = document.getElementById("screen-codex");
    codexList = document.getElementById("codex-list");
    screenGameOver = document.getElementById("screen-gameover");
    newRecordBadge = document.getElementById("new-record-badge");
    goWave = document.getElementById("go-wave");
    goKills = document.getElementById("go-kills");
    goGold = document.getElementById("go-gold");
    goScore = document.getElementById("go-score");
    goHighScore = document.getElementById("go-highscore");
    btnStart = document.getElementById("btn-start");
    btnCodexTitle = document.getElementById("btn-codex-title");
    btnCodexPause = document.getElementById("btn-codex-pause");
    btnCodexClose = document.getElementById("btn-codex-close");
    btnCodexBack = document.getElementById("btn-codex-back");
    btnMute = document.getElementById("btn-mute");
    btnPause = document.getElementById("btn-pause");
    btnResume = document.getElementById("btn-resume");
    btnRestartPause = document.getElementById("btn-restart-pause");
    btnRestart = document.getElementById("btn-restart");
    bannerTimeout = null;
    activeChoices = [];
    currentScreen = "title";
    codexOpen = false;
    hydrateStaticIcons() {
      const nodes = document.querySelectorAll("[data-icon]");
      nodes.forEach((el) => {
        const key = el.dataset.icon;
        if (key && UI_ICONS[key]) {
          el.innerHTML = UI_ICONS[key];
        }
      });
    }
    updateMuteIcon(muted) {
      const iconSlot = this.btnMute.querySelector(".px-icon");
      if (iconSlot) {
        iconSlot.innerHTML = muted ? UI_ICONS.soundOff : UI_ICONS.soundOn;
      }
      this.btnMute.title = muted ? "\u97F3\u6548: \u5173 (M)" : "\u97F3\u6548: \u5F00 (M)";
    }
    buildCodexList() {
      this.codexList.innerHTML = "";
      for (const entry of SKILL_CODEX) {
        const vis = SKILL_VISUALS[entry.id];
        const accent = vis?.accent ?? "#ffd24c";
        const row = document.createElement("div");
        row.className = "codex-row";
        row.style.setProperty("--card-accent", accent);
        row.innerHTML = `
        <div class="codex-icon">${vis ? vis.svg : ""}</div>
        <div class="codex-info">
          <div class="codex-name-line">
            <span class="codex-name">${entry.name}</span>
            <span class="codex-tag">${entry.tag}</span>
          </div>
          <div class="codex-desc">${entry.description}</div>
        </div>
      `;
        this.codexList.appendChild(row);
      }
    }
    openCodex() {
      this.codexOpen = true;
      this.screenCodex.classList.remove("hidden");
    }
    closeCodex() {
      this.codexOpen = false;
      this.screenCodex.classList.add("hidden");
    }
    pickUpgrade(id) {
      this.audio.playSfx("click");
      this.callbacks.onSelectUpgrade(id);
    }
    triggerDamageFlash() {
      this.damageVignette.classList.remove("flash-active");
      void this.damageVignette.offsetWidth;
      this.damageVignette.classList.add("flash-active");
    }
    setTitleHighScore(score) {
      this.titleHighScore.textContent = String(score);
    }
    showWaveBanner(text, isBoss = false) {
      if (this.bannerTimeout !== null) {
        window.clearTimeout(this.bannerTimeout);
        this.bannerTimeout = null;
      }
      this.waveBannerIcon.innerHTML = isBoss ? UI_ICONS.boss : UI_ICONS.wave;
      this.waveBannerText.textContent = text;
      this.waveBanner.classList.remove("hidden", "boss-warning");
      if (isBoss) {
        this.waveBanner.classList.add("boss-warning");
      }
      this.bannerTimeout = window.setTimeout(() => {
        this.waveBanner.classList.add("hidden");
        this.bannerTimeout = null;
      }, isBoss ? 3400 : 2200);
    }
    showLevelUpChoices(choices) {
      this.activeChoices = choices;
      this.upgradeGrid.innerHTML = "";
      choices.forEach((item, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "upgrade-card";
        const vis = SKILL_VISUALS[item.option.id];
        const accent = vis?.accent ?? "#ffd24c";
        card.style.setProperty("--card-accent", accent);
        const levelBadge = item.currentLevel === 0 ? "NEW" : `Lv.${item.currentLevel}\u2192${item.currentLevel + 1}`;
        const iconHtml = vis ? vis.svg : `<span>${item.option.icon}</span>`;
        card.innerHTML = `
        <span class="upgrade-hotkey pixel-num">${idx + 1}</span>
        <div class="upgrade-icon">${iconHtml}</div>
        <div class="upgrade-body">
          <div class="upgrade-name-row">
            <span class="upgrade-name">${item.option.name}</span>
            <span class="upgrade-tag pixel-num">${levelBadge}</span>
          </div>
          <div class="upgrade-desc">${item.option.description}</div>
        </div>
      `;
        card.addEventListener("click", () => {
          this.pickUpgrade(item.option.id);
        });
        this.upgradeGrid.appendChild(card);
      });
    }
    renderSnapshot(snap) {
      this.currentScreen = snap.screen;
      if (snap.screen === "playing" || snap.screen === "levelup" || snap.screen === "gameover") {
        this.closeCodex();
      }
      const showHud = snap.screen !== "title";
      this.hudTop.classList.toggle("hud-hidden", !showHud);
      this.hudBottom.classList.toggle("hud-hidden", !showHud);
      this.screenTitle.classList.toggle("hidden", snap.screen !== "title");
      this.screenLevelUp.classList.toggle("hidden", snap.screen !== "levelup");
      this.screenPause.classList.toggle("hidden", snap.screen !== "paused");
      this.screenGameOver.classList.toggle("hidden", snap.screen !== "gameover");
      this.titleHighScore.textContent = String(snap.highScore);
      if (!showHud) {
        this.bossBarWrap.classList.add("hidden");
        return;
      }
      const hpPct = Math.max(0, Math.min(100, snap.hp / Math.max(1, snap.maxHp) * 100));
      this.hpFill.style.width = `${hpPct.toFixed(1)}%`;
      this.hpText.textContent = `${Math.ceil(snap.hp)} / ${Math.ceil(snap.maxHp)}`;
      this.hpTrack.classList.toggle("hp-low", hpPct > 0 && hpPct <= 30);
      const xpPct = Math.max(0, Math.min(100, snap.xp / Math.max(1, snap.xpToNext) * 100));
      this.xpFill.style.width = `${xpPct.toFixed(1)}%`;
      this.xpText.textContent = `${Math.floor(snap.xp)} / ${snap.xpToNext}`;
      this.waveEl.textContent = String(snap.wave);
      this.waveTimerEl.textContent = `${Math.ceil(snap.waveTimeLeft)}s`;
      this.levelEl.textContent = String(snap.level);
      this.roadBuffEl.classList.toggle("hidden", !snap.onRoad);
      this.scoreEl.textContent = String(snap.score);
      this.highScoreEl.textContent = String(snap.highScore);
      this.killsEl.textContent = String(snap.kills);
      this.goldEl.textContent = String(snap.gold);
      if (snap.screen === "paused") {
        this.pauseWave.textContent = String(snap.wave);
        this.pauseKills.textContent = String(snap.kills);
        this.pauseScore.textContent = String(snap.score);
      }
      if (snap.boss && snap.screen !== "gameover") {
        this.bossBarWrap.classList.remove("hidden");
        this.bossNameEl.textContent = snap.boss.name;
        const bPct = Math.max(0, Math.min(100, snap.boss.hp / Math.max(1, snap.boss.maxHp) * 100));
        this.bossHpFill.style.width = `${bPct.toFixed(1)}%`;
        this.bossHpText.textContent = `${Math.ceil(snap.boss.hp)} / ${Math.ceil(snap.boss.maxHp)}`;
      } else {
        this.bossBarWrap.classList.add("hidden");
      }
      if (snap.screen === "gameover") {
        this.goWave.textContent = String(snap.wave);
        this.goKills.textContent = String(snap.kills);
        this.goGold.textContent = String(snap.gold);
        this.goScore.textContent = String(snap.score);
        this.goHighScore.textContent = String(snap.highScore);
        this.newRecordBadge.classList.toggle("hidden", !snap.isNewRecord);
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new AudioManager();
    const scene = new GameScene();
    const ui = new GameUI(audio, {
      onStart: () => scene.startNewRun(),
      onRestart: () => scene.startNewRun(),
      onTogglePause: () => scene.togglePause(),
      onSelectUpgrade: (id) => scene.applyUpgrade(id)
    });
    scene.bindServices(audio, ui);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#1f2b16",
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.CENTER_BOTH
      },
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    const handleResize = () => {
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      if (game.scale) {
        game.scale.resize(w, h);
      }
    };
    window.addEventListener("resize", handleResize);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
    window.game = {
      get state() {
        return scene.getDebugState();
      },
      sim(seconds) {
        scene.simSeconds(seconds);
      },
      pause() {
        scene.pauseSimulation();
      },
      resume() {
        scene.resumeSimulation();
      }
    };
  }
  void bootstrap();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJnMXpJNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NwYXRpYWxHcmlkLnRzIiwgIi4uL3NyYy90ZXJyYWluLnRzIiwgIi4uL3NyYy90ZXJyYWluUmVuZGVyZXIudHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9pY29ucy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IEdhbWVVSSB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBpZiBGb250RmFjZVNldCByZWFkaW5lc3MgcmVqZWN0c1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IEdhbWVTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSShhdWRpbywge1xuICAgIG9uU3RhcnQ6ICgpID0+IHNjZW5lLnN0YXJ0TmV3UnVuKCksXG4gICAgb25SZXN0YXJ0OiAoKSA9PiBzY2VuZS5zdGFydE5ld1J1bigpLFxuICAgIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHNjZW5lLnRvZ2dsZVBhdXNlKCksXG4gICAgb25TZWxlY3RVcGdyYWRlOiAoaWQ6IHN0cmluZykgPT4gc2NlbmUuYXBwbHlVcGdyYWRlKGlkKSxcbiAgfSk7XG5cbiAgc2NlbmUuYmluZFNlcnZpY2VzKGF1ZGlvLCB1aSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BoYXNlci1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWYyYjE2JyxcbiAgICBwaXhlbEFydDogdHJ1ZSxcbiAgICByb3VuZFBpeGVsczogdHJ1ZSxcbiAgICBhbnRpYWxpYXM6IGZhbHNlLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLkNFTlRFUl9CT1RILFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGhhbmRsZVJlc2l6ZSA9ICgpID0+IHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcbiAgICBpZiAoZ2FtZS5zY2FsZSkge1xuICAgICAgZ2FtZS5zY2FsZS5yZXNpemUodywgaCk7XG4gICAgfVxuICB9O1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcblxuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXREZWJ1Z1N0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zaW1TZWNvbmRzKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5wYXVzZVNpbXVsYXRpb24oKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnJlc3VtZVNpbXVsYXRpb24oKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdzaG9vdCdcbiAgfCAnYXhlJ1xuICB8ICdmaXJlJ1xuICB8ICd3YXRlcl9ib2x0J1xuICB8ICdoaXQnXG4gIHwgJ2dlbSdcbiAgfCAnY29pbidcbiAgfCAnbGV2ZWx1cCdcbiAgfCAnYm9zcydcbiAgfCAnaHVydCdcbiAgfCAnZ2FtZW92ZXInXG4gIHwgJ2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4ID0gbmV3IE1hcDxTZnhOYW1lLCBIb3dsPigpO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQgPSBuZXcgTWFwPFNmeE5hbWUsIG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtUGxheWluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fd2lsZGVybmVzcy5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMzYsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc2Z4U3BlY3M6IEFycmF5PFtTZnhOYW1lLCBzdHJpbmcsIG51bWJlcl0+ID0gW1xuICAgICAgWydzaG9vdCcsICdhc3NldHMvYXVkaW8vc2Z4X3Nob290LndhdicsIDAuMzVdLFxuICAgICAgWydheGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9heGUud2F2JywgMC4zOF0sXG4gICAgICBbJ2ZpcmUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9maXJlLndhdicsIDAuNF0sXG4gICAgICBbJ3dhdGVyX2JvbHQnLCAnYXNzZXRzL2F1ZGlvL3NmeF93YXRlcl9ib2x0LndhdicsIDAuMzJdLFxuICAgICAgWydoaXQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9oaXQud2F2JywgMC4zXSxcbiAgICAgIFsnZ2VtJywgJ2Fzc2V0cy9hdWRpby9zZnhfZ2VtLndhdicsIDAuMjhdLFxuICAgICAgWydjb2luJywgJ2Fzc2V0cy9hdWRpby9zZnhfY29pbi53YXYnLCAwLjM0XSxcbiAgICAgIFsnbGV2ZWx1cCcsICdhc3NldHMvYXVkaW8vc2Z4X2xldmVsdXAud2F2JywgMC41NV0sXG4gICAgICBbJ2Jvc3MnLCAnYXNzZXRzL2F1ZGlvL3NmeF9ib3NzLndhdicsIDAuNTVdLFxuICAgICAgWydodXJ0JywgJ2Fzc2V0cy9hdWRpby9zZnhfaHVydC53YXYnLCAwLjVdLFxuICAgICAgWydnYW1lb3ZlcicsICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicsIDAuNTJdLFxuICAgICAgWydjbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsIDAuMzVdLFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IFtuYW1lLCBzcmMsIHZvbHVtZV0gb2Ygc2Z4U3BlY3MpIHtcbiAgICAgIHRoaXMuc2Z4LnNldChcbiAgICAgICAgbmFtZSxcbiAgICAgICAgbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogW3NyY10sXG4gICAgICAgICAgdm9sdW1lLFxuICAgICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGN0eCA9IEhvd2xlci5jdHg7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBjdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gY29udGV4dCByZXN1bWUgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtUGxheWluZykge1xuICAgICAgdGhpcy5iZ21QbGF5aW5nID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChuYW1lOiBTZnhOYW1lLCBtaW5JbnRlcnZhbE1zID0gNDUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KG5hbWUpID8/IDA7XG4gICAgaWYgKG5vdyAtIHByZXYgPCBtaW5JbnRlcnZhbE1zKSByZXR1cm47XG4gICAgdGhpcy5sYXN0UGxheWVkLnNldChuYW1lLCBub3cpO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnguZ2V0KG5hbWUpO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldEJnbUR1Y2soZHVja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS52b2x1bWUoZHVja2VkID8gMC4xNiA6IDAuMzYpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRIaWdoU2NvcmUsIHBvbGxIYXJkd2FyZUdhbWVwYWQsIHNhdmVIaWdoU2NvcmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTcGF0aWFsR3JpZCB9IGZyb20gJy4uL3NwYXRpYWxHcmlkJztcbmltcG9ydCB7XG4gIFRlcnJhaW5Qb2ludCxcbiAgVGVycmFpblR5cGUsXG4gIFdPUkxEX0NFTlRFUixcbiAgV09STERfU0laRSxcbiAgV2lsZGVybmVzc1RlcnJhaW4sXG59IGZyb20gJy4uL3RlcnJhaW4nO1xuaW1wb3J0IHsgVGVycmFpblJlbmRlcmVyIH0gZnJvbSAnLi4vdGVycmFpblJlbmRlcmVyJztcbmltcG9ydCB7XG4gIEVuZW15S2luZCxcbiAgR2FtZVNjcmVlbixcbiAgSHVkU25hcHNob3QsXG4gIFBsYXllclN0YXRzLFxuICBVUEdSQURFX1BPT0wsXG4gIFVwZ3JhZGVPcHRpb24sXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEdhbWVVSSwgVXBncmFkZUNob2ljZUl0ZW0gfSBmcm9tICcuLi91aSc7XG5cbmNvbnN0IFdBVkVfRFVSQVRJT04gPSAyMjsgLy8gc2Vjb25kcyBwZXIgd2F2ZVxuXG5jb25zdCBNQVhfQUNUSVZFX0VORU1JRVMgPSA4MDtcbmNvbnN0IE1BWF9BQ1RJVkVfUElDS1VQUyA9IDE4MDtcbmNvbnN0IE1BWF9FTkVNWV9QUk9KRUNUSUxFUyA9IDQ4O1xuY29uc3QgTUFYX0ZMT0FUSU5HX1RFWFRTID0gMzY7XG5jb25zdCBNQVhfUFVMU0VfUklOR1MgPSAxMDtcbmNvbnN0IE1BWF9FTkVNWV9SQURJVVMgPSAzNjtcbmNvbnN0IEdSSURfQ0VMTF9TSVpFID0gOTY7XG5cbmludGVyZmFjZSBPYnN0YWNsZVByb3Age1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgRW5lbXlFbnRpdHkge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIGlkOiBudW1iZXI7XG4gIGFpQmF0Y2g6IG51bWJlcjtcbiAga2luZDogRW5lbXlLaW5kO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgaHA6IG51bWJlcjtcbiAgbWF4SHA6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgZGFtYWdlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgYmFzZVRpbnQ6IG51bWJlciB8IG51bGw7XG4gIHhwVmFsdWU6IG51bWJlcjtcbiAgZ29sZENoYW5jZTogbnVtYmVyO1xuICBzY29yZVZhbHVlOiBudW1iZXI7XG4gIGlzQm9zczogYm9vbGVhbjtcbiAgYm9zc1RpZXI6IG51bWJlcjtcbiAgaXNBcXVhdGljOiBib29sZWFuO1xuICBpc1JhbmdlZDogYm9vbGVhbjtcbiAgaXNGbHlpbmc6IGJvb2xlYW47XG4gIGZsYXNoVGltZXI6IG51bWJlcjtcbiAga25vY2tWeDogbnVtYmVyO1xuICBrbm9ja1Z5OiBudW1iZXI7XG4gIGRhc2hUaW1lcjogbnVtYmVyO1xuICBkYXNoQ29vbGRvd246IG51bWJlcjtcbiAgYXR0YWNrQ29vbGRvd246IG51bWJlcjtcbiAgc3RyYWZlRGlyOiBudW1iZXI7XG4gIGxhc3REZXB0aDogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGF1cmE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmMgfCBudWxsO1xuICBib3NzQ3Jvd246IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbDtcbiAgaHBCZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaHBGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xufVxuXG50eXBlIFdlYXBvbktpbmQgPSAnYm9sdCcgfCAnYXhlJyB8ICdmaXJlYmFsbCc7XG5cbmludGVyZmFjZSBQcm9qZWN0aWxlRW50aXR5IHtcbiAga2luZDogV2VhcG9uS2luZDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGRhbWFnZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgcGllcmNlOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBhb2VSYWRpdXM6IG51bWJlcjtcbiAgbGFzdERlcHRoOiBudW1iZXI7XG4gIGhpdElkczogU2V0PG51bWJlcj47XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbn1cblxuaW50ZXJmYWNlIEVuZW15UHJvamVjdGlsZUVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBkYW1hZ2U6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBsYXN0RGVwdGg6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xufVxuXG5pbnRlcmZhY2UgUGlja3VwRW50aXR5IHtcbiAga2luZDogJ2dlbV9ibHVlJyB8ICdnZW1fZ3JlZW4nIHwgJ2dlbV9wdXJwbGUnIHwgJ2NvaW4nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdmFsdWU6IG51bWJlcjtcbiAgbWFnbmV0aXplZDogYm9vbGVhbjtcbiAgZHJpZnRUb1Nob3JlOiBib29sZWFuO1xuICBzaG9yZVg6IG51bWJlcjtcbiAgc2hvcmVZOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nVGV4dCB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgbGFzdExhYmVsOiBzdHJpbmc7XG4gIGxhc3RDb2xvcjogc3RyaW5nO1xuICBsYXN0U2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFB1bHNlUmluZyB7XG4gIGNpcmNsZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgdWkhOiBHYW1lVUk7XG5cbiAgcHVibGljIHNjcmVlblN0YXRlOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIHByZXZIaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGlzTmV3UmVjb3JkID0gZmFsc2U7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyWCA9IFdPUkxEX0NFTlRFUjtcbiAgcHJpdmF0ZSBwbGF5ZXJZID0gV09STERfQ0VOVEVSO1xuICBwcml2YXRlIHBsYXllckZhY2luZ0xlZnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbGF5ZXJJbnZ1bG4gPSAwO1xuICBwcml2YXRlIHBsYXllckhpdEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHBsYXllclNoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIHBsYXllck1pbmlIcEJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBwbGF5ZXJNaW5pSHBGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGF0cyE6IFBsYXllclN0YXRzO1xuXG4gIC8vIFByb2dyZXNzaW9uICYgV2F2ZVxuICBwcml2YXRlIHhwID0gMDtcbiAgcHJpdmF0ZSB4cFRvTmV4dCA9IDEwO1xuICBwcml2YXRlIGxldmVsID0gMTtcbiAgcHJpdmF0ZSB3YXZlID0gMTtcbiAgcHJpdmF0ZSB3YXZlVGltZXIgPSBXQVZFX0RVUkFUSU9OO1xuICBwcml2YXRlIGtpbGxzID0gMDtcbiAgcHJpdmF0ZSBnb2xkID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdXBncmFkZUxldmVscyA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgLy8gU3Bhd25lcnMgJiB3ZWFwb24gdGltZXJzXG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgY3Jvc3Nib3dDb29sZG93biA9IDA7XG4gIHByaXZhdGUgYXhlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGZpcmViYWxsQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHB1bHNlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIG5leHRFbmVteUlkID0gMTtcbiAgcHJpdmF0ZSBzaW1GcmFtZSA9IDA7XG5cbiAgLy8gV29ybGQgJiBhY3RpdmUgZW50aXRpZXNcbiAgcHJpdmF0ZSB0ZXJyYWluID0gbmV3IFdpbGRlcm5lc3NUZXJyYWluKCk7XG4gIHByaXZhdGUgdGVycmFpblJlbmRlcmVyITogVGVycmFpblJlbmRlcmVyO1xuICBwcml2YXRlIHRlbXBQb3M6IFRlcnJhaW5Qb2ludCA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIG9ic3RhY2xlczogT2JzdGFjbGVQcm9wW10gPSBbXTtcbiAgcHJpdmF0ZSBlbmVtaWVzOiBFbmVteUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcHJvamVjdGlsZXM6IFByb2plY3RpbGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGVuZW15UHJvamVjdGlsZXM6IEVuZW15UHJvamVjdGlsZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGlja3VwczogUGlja3VwRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRzOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlUmluZ3M6IFB1bHNlUmluZ1tdID0gW107XG5cbiAgLy8gT2JqZWN0IFBvb2xzXG4gIHByaXZhdGUgZW5lbXlQb29sOiBFbmVteUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcHJvamVjdGlsZVBvb2w6IFByb2plY3RpbGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGVuZW15UHJvamVjdGlsZVBvb2w6IEVuZW15UHJvamVjdGlsZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGlja3VwUG9vbDogUGlja3VwRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmbG9hdGluZ1RleHRQb29sOiBGbG9hdGluZ1RleHRbXSA9IFtdO1xuICBwcml2YXRlIHB1bHNlUmluZ1Bvb2w6IFB1bHNlUmluZ1tdID0gW107XG5cbiAgLy8gU3BhdGlhbCBIYXNoIEdyaWQgZm9yIGxvY2FsaXplZCBjb2xsaXNpb24gJiBwcm94aW1pdHlcbiAgcHJpdmF0ZSBlbmVteUdyaWQgPSBuZXcgU3BhdGlhbEdyaWQoV09STERfU0laRSwgR1JJRF9DRUxMX1NJWkUsIE1BWF9BQ1RJVkVfRU5FTUlFUyArIDE2KTtcbiAgcHJpdmF0ZSBlbmVtaWVzRGlydHkgPSBmYWxzZTtcblxuICAvLyBJbnB1dCAoS2V5Ym9hcmQgKyBGbG9hdGluZyBWaXJ0dWFsIEpveXN0aWNrKVxuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkIToge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgam95QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgam95UG9pbnRlcklkID0gLTE7XG4gIHByaXZhdGUgam95T3JpZ2luWCA9IDA7XG4gIHByaXZhdGUgam95T3JpZ2luWSA9IDA7XG4gIHByaXZhdGUgam95Q3VyclggPSAwO1xuICBwcml2YXRlIGpveUN1cnJZID0gMDtcbiAgcHJpdmF0ZSBqb3lHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgam95RHJhd24gPSBmYWxzZTtcblxuICAvLyBSZXVzYWJsZSBtb3ZlbWVudCB2ZWN0b3IgdG8gYXZvaWQgcGVyLWZyYW1lIGFsbG9jYXRpb25zXG4gIHByaXZhdGUgbW92ZVZlYyA9IHsgbXg6IDAsIG15OiAwIH07XG5cbiAgcHJpdmF0ZSBsYXN0SHVkUHVzaCA9IDA7XG4gIHByaXZhdGUgdGl0bGVEZW1vUGhhc2UgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBiaW5kU2VydmljZXMoYXVkaW86IEF1ZGlvTWFuYWdlciwgdWk6IEdhbWVVSSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnVpID0gdWk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllckZhY2luZ0xlZnQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ3JvdW5kX3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dpbGRlcm5lc3NfZ3JvdW5kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvdGVycmFpbl93YXRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvYWRfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvdGVycmFpbl9yb2FkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJpZGdlX3Nwcml0ZScsICdhc3NldHMvc3ByaXRlcy90ZXJyYWluX2JyaWRnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhdGVyX2JvbHQnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfd2F0ZXJfYm9sdC5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVyb193YWxrJywgJ2Fzc2V0cy9zcHJpdGVzL2hlcm9fd2Fsa184eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3NsaW1lX21vdmUnLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfc2xpbWVfbW92ZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2dvYmxpbl93YWxrJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZW15X2dvYmxpbl93YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYmF0X2ZseScsICdhc3NldHMvc3ByaXRlcy9lbmVteV9iYXRfZmx5Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnc2tlbGV0b25fd2FsaycsICdhc3NldHMvc3ByaXRlcy9lbmVteV9za2VsZXRvbl93YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnd2F0ZXJfc3Bpcml0X3N3aW0nLCAnYXNzZXRzL3Nwcml0ZXMvZW5lbXlfd2F0ZXJfc3Bpcml0X3N3aW1fOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdib3NzX3dhbGsnLCAnYXNzZXRzL3Nwcml0ZXMvYm9zc19iZWhlbW90aF93YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwcm9wc19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9wcm9wc19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BpY2t1cHNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvcGlja3Vwc19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3Byb2plY3RpbGVzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL3Byb2plY3RpbGVzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBvYmplY3QgcG9vbHMgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnQgYmVjYXVzZSBQaGFzZXIgZGVzdHJveXMgb2xkIGRpc3BsYXkgb2JqZWN0cyBvbiBzaHV0ZG93blxuICAgIHRoaXMuZW5lbWllcyA9IFtdO1xuICAgIHRoaXMucHJvamVjdGlsZXMgPSBbXTtcbiAgICB0aGlzLmVuZW15UHJvamVjdGlsZXMgPSBbXTtcbiAgICB0aGlzLnBpY2t1cHMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMgPSBbXTtcbiAgICB0aGlzLnB1bHNlUmluZ3MgPSBbXTtcbiAgICB0aGlzLmVuZW15UG9vbCA9IFtdO1xuICAgIHRoaXMucHJvamVjdGlsZVBvb2wgPSBbXTtcbiAgICB0aGlzLmVuZW15UHJvamVjdGlsZVBvb2wgPSBbXTtcbiAgICB0aGlzLnBpY2t1cFBvb2wgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dFBvb2wgPSBbXTtcbiAgICB0aGlzLnB1bHNlUmluZ1Bvb2wgPSBbXTtcbiAgICB0aGlzLmVuZW15R3JpZC5jbGVhcigpO1xuICAgIHRoaXMuZW5lbWllc0RpcnR5ID0gZmFsc2U7XG4gICAgdGhpcy5zaW1GcmFtZSA9IDA7XG5cbiAgICB0aGlzLmNyZWF0ZUFuaW1hdGlvbnMoKTtcbiAgICB0aGlzLnNldHVwR3JvdW5kQW5kUHJvcHMoKTtcbiAgICB0aGlzLnNldHVwUGxheWVyVmlzdWFscygpO1xuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuICAgIHRoaXMucmVzZXRSdW5TdGF0cygpO1xuXG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIDAsIFdPUkxEX1NJWkUsIFdPUkxEX1NJWkUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zdGFydEZvbGxvdyh0aGlzLnBsYXllclNwcml0ZSwgdHJ1ZSwgMC4xNiwgMC4xNik7XG5cbiAgICAvLyBTcGF3biBhIGZldyBhbWJpZW50IG1vbnN0ZXJzIG9uIHRpdGxlIHNjcmVlbiBmb3IgYSBsaXZlIGFuaW1hdGVkIGJhY2tncm91bmRcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bkVuZW15TmVhclBsYXllcihpICUgMiA9PT0gMCA/ICdzbGltZScgOiAnYmF0JywgMjYwICsgaSAqIDI4KTtcbiAgICB9XG5cbiAgICB2b2lkIGxvYWRIaWdoU2NvcmUoKS50aGVuKChocykgPT4ge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgaHMpO1xuICAgICAgdGhpcy5wcmV2SGlnaFNjb3JlID0gdGhpcy5oaWdoU2NvcmU7XG4gICAgICB0aGlzLnVpLnNldFRpdGxlSGlnaFNjb3JlKHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMucHVzaEh1ZCh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucHVzaEh1ZCh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW5pbWF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjczogQXJyYXk8eyBrZXk6IHN0cmluZzsgdGV4OiBzdHJpbmc7IHN0YXJ0OiBudW1iZXI7IGVuZDogbnVtYmVyOyBmcHM6IG51bWJlciB9PiA9IFtcbiAgICAgIHsga2V5OiAnYW5pbV9oZXJvX3dhbGsnLCB0ZXg6ICdoZXJvX3dhbGsnLCBzdGFydDogMCwgZW5kOiAxNSwgZnBzOiAxMiB9LFxuICAgICAgeyBrZXk6ICdhbmltX2hlcm9faWRsZScsIHRleDogJ2hlcm9fd2FsaycsIHN0YXJ0OiAwLCBlbmQ6IDMsIGZwczogNSB9LFxuICAgICAgeyBrZXk6ICdhbmltX3NsaW1lX21vdmUnLCB0ZXg6ICdzbGltZV9tb3ZlJywgc3RhcnQ6IDAsIGVuZDogMTUsIGZwczogMTAgfSxcbiAgICAgIHsga2V5OiAnYW5pbV9nb2JsaW5fd2FsaycsIHRleDogJ2dvYmxpbl93YWxrJywgc3RhcnQ6IDAsIGVuZDogMTUsIGZwczogMTIgfSxcbiAgICAgIHsga2V5OiAnYW5pbV9iYXRfZmx5JywgdGV4OiAnYmF0X2ZseScsIHN0YXJ0OiAwLCBlbmQ6IDE1LCBmcHM6IDEyIH0sXG4gICAgICB7IGtleTogJ2FuaW1fc2tlbGV0b25fd2FsaycsIHRleDogJ3NrZWxldG9uX3dhbGsnLCBzdGFydDogMCwgZW5kOiAxNSwgZnBzOiAxMCB9LFxuICAgICAgeyBrZXk6ICdhbmltX3dhdGVyX3NwaXJpdF9zd2ltJywgdGV4OiAnd2F0ZXJfc3Bpcml0X3N3aW0nLCBzdGFydDogMCwgZW5kOiAxNSwgZnBzOiAxMCB9LFxuICAgICAgeyBrZXk6ICdhbmltX2Jvc3Nfd2FsaycsIHRleDogJ2Jvc3Nfd2FsaycsIHN0YXJ0OiAwLCBlbmQ6IDE1LCBmcHM6IDEwIH0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgcyBvZiBzcGVjcykge1xuICAgICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cyhzLmtleSkpIHtcbiAgICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICAgIGtleTogcy5rZXksXG4gICAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKHMudGV4LCB7IHN0YXJ0OiBzLnN0YXJ0LCBlbmQ6IHMuZW5kIH0pLFxuICAgICAgICAgIGZyYW1lUmF0ZTogcy5mcHMsXG4gICAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFdvcmxkT2JqZWN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZW5lbWllcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5yZWxlYXNlRW5lbXlUb1Bvb2wodGhpcy5lbmVtaWVzW2ldKTtcbiAgICB9XG4gICAgdGhpcy5lbmVtaWVzLmxlbmd0aCA9IDA7XG4gICAgdGhpcy5lbmVtaWVzRGlydHkgPSBmYWxzZTtcbiAgICB0aGlzLmVuZW15R3JpZC5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnByb2plY3RpbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlbGVhc2VQcm9qZWN0aWxlVG9Qb29sKHRoaXMucHJvamVjdGlsZXNbaV0pO1xuICAgIH1cbiAgICB0aGlzLnByb2plY3RpbGVzLmxlbmd0aCA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5yZWxlYXNlRW5lbXlQcm9qZWN0aWxlVG9Qb29sKHRoaXMuZW5lbXlQcm9qZWN0aWxlc1tpXSk7XG4gICAgfVxuICAgIHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5sZW5ndGggPSAwO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnBpY2t1cHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMucmVsZWFzZVBpY2t1cFRvUG9vbCh0aGlzLnBpY2t1cHNbaV0pO1xuICAgIH1cbiAgICB0aGlzLnBpY2t1cHMubGVuZ3RoID0gMDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlbGVhc2VGbG9hdGluZ1RleHRUb1Bvb2wodGhpcy5mbG9hdGluZ1RleHRzW2ldKTtcbiAgICB9XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCA9IDA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucHVsc2VSaW5ncy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5yZWxlYXNlUHVsc2VSaW5nVG9Qb29sKHRoaXMucHVsc2VSaW5nc1tpXSk7XG4gICAgfVxuICAgIHRoaXMucHVsc2VSaW5ncy5sZW5ndGggPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBpc1NhZmVQcm9wU3BvdChweDogbnVtYmVyLCBweTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMudGVycmFpbi5nZXRUZXJyYWluQXQocHgsIHB5KSAhPT0gVGVycmFpblR5cGUuTEFORCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHBhZCA9IDQ0O1xuICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGVycmFpbkF0KHB4IC0gcGFkLCBweSkgIT09IFRlcnJhaW5UeXBlLkxBTkQpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy50ZXJyYWluLmdldFRlcnJhaW5BdChweCArIHBhZCwgcHkpICE9PSBUZXJyYWluVHlwZS5MQU5EKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMudGVycmFpbi5nZXRUZXJyYWluQXQocHgsIHB5IC0gcGFkKSAhPT0gVGVycmFpblR5cGUuTEFORCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGVycmFpbkF0KHB4LCBweSArIHBhZCkgIT09IFRlcnJhaW5UeXBlLkxBTkQpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBHcm91bmRBbmRQcm9wcygpOiB2b2lkIHtcbiAgICB0aGlzLnRlcnJhaW5SZW5kZXJlciA9IG5ldyBUZXJyYWluUmVuZGVyZXIodGhpcywgdGhpcy50ZXJyYWluKTtcbiAgICB0aGlzLnRlcnJhaW5SZW5kZXJlci5jcmVhdGUoKTtcblxuICAgIHRoaXMub2JzdGFjbGVzID0gW107XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBwc2V1ZG8tcmFuZG9tIHdpbGRlcm5lc3MgcHJvcHMgb24gb3BlbiBncmFzcyBsYW5kIG9ubHlcbiAgICBsZXQgc2VlZCA9IDEzMzc5O1xuICAgIGNvbnN0IHJhbmQgPSAoKTogbnVtYmVyID0+IHtcbiAgICAgIHNlZWQgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgIHJldHVybiBzZWVkIC8gNDI5NDk2NzI5NjtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMTAgJiYgdGhpcy5vYnN0YWNsZXMubGVuZ3RoIDwgNzU7IGkrKykge1xuICAgICAgY29uc3QgcHggPSAyMjAgKyByYW5kKCkgKiAoV09STERfU0laRSAtIDQ0MCk7XG4gICAgICBjb25zdCBweSA9IDIyMCArIHJhbmQoKSAqIChXT1JMRF9TSVpFIC0gNDQwKTtcbiAgICAgIGNvbnN0IGRpc3RGcm9tU3Bhd24gPSBNYXRoLmh5cG90KHB4IC0gV09STERfQ0VOVEVSLCBweSAtIFdPUkxEX0NFTlRFUik7XG4gICAgICBpZiAoZGlzdEZyb21TcGF3biA8IDI4MCkgY29udGludWU7XG4gICAgICBpZiAoIXRoaXMuaXNTYWZlUHJvcFNwb3QocHgsIHB5KSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGZyYW1lID0gTWF0aC5mbG9vcihyYW5kKCkgKiA0KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHB4LCBweSwgJ3Byb3BzX3NoZWV0JywgZnJhbWUpO1xuICAgICAgLy8gcHJvcHNfc2hlZXQgZnJhbWVzIGFyZSA1MTJ4NTEyIGJvdHRvbS1hbmNob3JlZFxuICAgICAgc3ByaXRlLnNldE9yaWdpbigwLjUsIDAuODgpO1xuICAgICAgY29uc3Qgc2NhbGUgPSBmcmFtZSA9PT0gMyA/IDAuMjQgOiAwLjIxO1xuICAgICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHNwcml0ZS5zZXREZXB0aChweSk7XG5cbiAgICAgIC8vIEJ1c2hlcyAoZnJhbWUgMikgYXJlIHNvZnQgd2Fsay10aHJvdWdoIGZvbGlhZ2U7IHJvY2tzL3N0dW1wcy9waWxsYXJzIGhhdmUgY29sbGlzaW9uXG4gICAgICBjb25zdCByYWRpdXMgPSBmcmFtZSA9PT0gMiA/IDAgOiBmcmFtZSA9PT0gMyA/IDIwIDogMjI7XG4gICAgICB0aGlzLm9ic3RhY2xlcy5wdXNoKHsgeDogcHgsIHk6IHB5LCByYWRpdXMsIHNwcml0ZSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldHVwUGxheWVyVmlzdWFscygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllclNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoV09STERfQ0VOVEVSLCBXT1JMRF9DRU5URVIgKyAxNiwgMzYsIDE0LCAweDAwMDAwMCwgMC40Mik7XG4gICAgdGhpcy5wbGF5ZXJTaGFkb3cuc2V0RGVwdGgoV09STERfQ0VOVEVSIC0gMSk7XG5cbiAgICB0aGlzLnBsYXllclNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShXT1JMRF9DRU5URVIsIFdPUkxEX0NFTlRFUiwgJ2hlcm9fd2FsaycsIDApO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldE9yaWdpbigwLjUsIDAuODUpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFNjYWxlKDAuMjE1KTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXREZXB0aChXT1JMRF9DRU5URVIpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnBsYXkoJ2FuaW1faGVyb19pZGxlJyk7XG5cbiAgICB0aGlzLnBsYXllck1pbmlIcEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKFdPUkxEX0NFTlRFUiwgV09STERfQ0VOVEVSICsgMjQsIDQ0LCA2LCAweDBkMGExMiwgMC44OCk7XG4gICAgdGhpcy5wbGF5ZXJNaW5pSHBCZy5zZXRTdHJva2VTdHlsZSgxLCAweDQ1M2I1OSk7XG4gICAgdGhpcy5wbGF5ZXJNaW5pSHBCZy5zZXREZXB0aCg5OTk4KTtcblxuICAgIHRoaXMucGxheWVyTWluaUhwRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShXT1JMRF9DRU5URVIgLSAyMSwgV09STERfQ0VOVEVSICsgMjQsIDQyLCA0LCAweDQ5ZTM2OCwgMSk7XG4gICAgdGhpcy5wbGF5ZXJNaW5pSHBGaWxsLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMucGxheWVyTWluaUhwRmlsbC5zZXREZXB0aCg5OTk5KTtcblxuICAgIHRoaXMuam95R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmpveUdmeC5zZXRTY3JvbGxGYWN0b3IoMCk7XG4gICAgdGhpcy5qb3lHZnguc2V0RGVwdGgoMTAwMDApO1xuICAgIHRoaXMuam95RHJhd24gPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuam95QWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuam95UG9pbnRlcklkID0gcG9pbnRlci5pZDtcbiAgICAgIHRoaXMuam95T3JpZ2luWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuam95T3JpZ2luWSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuam95Q3VyclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmpveUN1cnJZID0gcG9pbnRlci55O1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5qb3lBY3RpdmUgfHwgcG9pbnRlci5pZCAhPT0gdGhpcy5qb3lQb2ludGVySWQpIHJldHVybjtcbiAgICAgIHRoaXMuam95Q3VyclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmpveUN1cnJZID0gcG9pbnRlci55O1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kSm95ID0gKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAocG9pbnRlci5pZCA9PT0gdGhpcy5qb3lQb2ludGVySWQpIHtcbiAgICAgICAgdGhpcy5qb3lBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5qb3lQb2ludGVySWQgPSAtMTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgZW5kSm95KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgZW5kSm95KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRSdW5TdGF0cygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXllclggPSBXT1JMRF9DRU5URVI7XG4gICAgdGhpcy5wbGF5ZXJZID0gV09STERfQ0VOVEVSO1xuICAgIHRoaXMucGxheWVyRmFjaW5nTGVmdCA9IGZhbHNlO1xuICAgIHRoaXMucGxheWVySW52dWxuID0gMDtcbiAgICB0aGlzLnBsYXllckhpdEZsYXNoID0gMDtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcblxuICAgIHRoaXMuc3RhdHMgPSB7XG4gICAgICBocDogMTAwLFxuICAgICAgbWF4SHA6IDEwMCxcbiAgICAgIG1vdmVTcGVlZDogMjE1LFxuICAgICAgYXR0YWNrTXVsdDogMSxcbiAgICAgIGF0dGFja1NwZWVkTXVsdDogMSxcbiAgICAgIGFyZWFNdWx0OiAxLFxuICAgICAgcGlja3VwUmFuZ2U6IDEwNSxcbiAgICAgIGV4dHJhUHJvamVjdGlsZXM6IDAsXG4gICAgICBncmVlZE11bHQ6IDEsXG4gICAgICBjcm9zc2Jvd0xldmVsOiAxLFxuICAgICAgYXhlTGV2ZWw6IDAsXG4gICAgICBmaXJlYmFsbExldmVsOiAwLFxuICAgICAgcHVsc2VMZXZlbDogMCxcbiAgICB9O1xuXG4gICAgdGhpcy54cCA9IDA7XG4gICAgdGhpcy54cFRvTmV4dCA9IDEwO1xuICAgIHRoaXMubGV2ZWwgPSAxO1xuICAgIHRoaXMud2F2ZSA9IDE7XG4gICAgdGhpcy53YXZlVGltZXIgPSBXQVZFX0RVUkFUSU9OO1xuICAgIHRoaXMua2lsbHMgPSAwO1xuICAgIHRoaXMuZ29sZCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5pc05ld1JlY29yZCA9IGZhbHNlO1xuICAgIHRoaXMucHJldkhpZ2hTY29yZSA9IHRoaXMuaGlnaFNjb3JlO1xuICAgIHRoaXMudXBncmFkZUxldmVscy5jbGVhcigpO1xuXG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC4yO1xuICAgIHRoaXMuY3Jvc3Nib3dDb29sZG93biA9IDAuMjU7XG4gICAgdGhpcy5heGVDb29sZG93biA9IDAuNjtcbiAgICB0aGlzLmZpcmViYWxsQ29vbGRvd24gPSAwLjg7XG4gICAgdGhpcy5wdWxzZUNvb2xkb3duID0gMS4wO1xuICAgIHRoaXMuc2ltRnJhbWUgPSAwO1xuXG4gICAgdGhpcy5qb3lBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmpveVBvaW50ZXJJZCA9IC0xO1xuXG4gICAgdGhpcy5zeW5jUGxheWVyVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRXb3JsZE9iamVjdHMoKTtcbiAgICB0aGlzLnJlc2V0UnVuU3RhdHMoKTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2soZmFsc2UpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMucGxheWVyWCwgdGhpcy5wbGF5ZXJZKTtcbiAgICB0aGlzLnVpLnNob3dXYXZlQmFubmVyKCdcdTdCMkMgMSBcdTZDRTInKTtcbiAgICAvLyBJbW1lZGlhdGUgb3BlbmluZyBwYWNrIHNvIGFjdGlvbiBiZWdpbnMgcmlnaHQgYXdheVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduRW5lbXlOZWFyUGxheWVyKCdzbGltZScsIDMzMCArIChpICUgMykgKiAzNSk7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25FbmVteU5lYXJQbGF5ZXIoJ3dhdGVyX3NwaXJpdCcpO1xuICAgIHRoaXMucHVzaEh1ZCh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVQYXVzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BhdXNlZCc7XG4gICAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2sodHJ1ZSk7XG4gICAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGF1c2VkJykge1xuICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMuYXVkaW8uc2V0QmdtRHVjayhmYWxzZSk7XG4gICAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBhdXNlU2ltdWxhdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BhdXNlZCc7XG4gICAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc3VtZVNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwYXVzZWQnKSB7XG4gICAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5wdXNoSHVkKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhcHBseVVwZ3JhZGUoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAnbGV2ZWx1cCcpIHJldHVybjtcbiAgICBjb25zdCBwcmV2ID0gdGhpcy51cGdyYWRlTGV2ZWxzLmdldChpZCkgPz8gMDtcbiAgICB0aGlzLnVwZ3JhZGVMZXZlbHMuc2V0KGlkLCBwcmV2ICsgMSk7XG5cbiAgICBzd2l0Y2ggKGlkKSB7XG4gICAgICBjYXNlICdhdHRhY2tfdXAnOlxuICAgICAgICB0aGlzLnN0YXRzLmF0dGFja011bHQgKz0gMC4yNTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzcGVlZF91cCc6XG4gICAgICAgIHRoaXMuc3RhdHMubW92ZVNwZWVkICo9IDEuMTU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnYXJlYV91cCc6XG4gICAgICAgIHRoaXMuc3RhdHMuYXJlYU11bHQgKz0gMC4yMjtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdoYXN0ZV91cCc6XG4gICAgICAgIHRoaXMuc3RhdHMuYXR0YWNrU3BlZWRNdWx0ICs9IDAuMTY7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbXVsdGlzaG90JzpcbiAgICAgICAgdGhpcy5zdGF0cy5leHRyYVByb2plY3RpbGVzICs9IDE7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAndml0YWxpdHknOlxuICAgICAgICB0aGlzLnN0YXRzLm1heEhwICs9IDI1O1xuICAgICAgICB0aGlzLnN0YXRzLmhwID0gTWF0aC5taW4odGhpcy5zdGF0cy5tYXhIcCwgdGhpcy5zdGF0cy5ocCArIDQ1KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdtYWduZXQnOlxuICAgICAgICB0aGlzLnN0YXRzLnBpY2t1cFJhbmdlICo9IDEuNDU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnd2VhcG9uX2F4ZSc6XG4gICAgICAgIHRoaXMuc3RhdHMuYXhlTGV2ZWwgKz0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3ZWFwb25fZmlyZSc6XG4gICAgICAgIHRoaXMuc3RhdHMuZmlyZWJhbGxMZXZlbCArPSAxO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3dlYXBvbl9wdWxzZSc6XG4gICAgICAgIHRoaXMuc3RhdHMucHVsc2VMZXZlbCArPSAxO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2dyZWVkJzpcbiAgICAgICAgdGhpcy5zdGF0cy5ncmVlZE11bHQgKz0gMC4yNTtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2soZmFsc2UpO1xuICAgIHRoaXMucHVzaEh1ZCh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZGVsdGEgLyAxMDAwKSk7XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RlcFRpdGxlUHJldmlldyhkdCk7XG4gICAgICB0aGlzLmRyYXdKb3lzdGlja092ZXJsYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5kcmF3Sm95c3RpY2tPdmVybGF5KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMuZHJhd0pveXN0aWNrT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwVGl0bGVQcmV2aWV3KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlRGVtb1BoYXNlICs9IGR0O1xuICAgIHRoaXMudGVycmFpblJlbmRlcmVyLnVwZGF0ZShkdCk7XG4gICAgaWYgKHRoaXMucGxheWVyU3ByaXRlLmFuaW1zLmN1cnJlbnRBbmltPy5rZXkgIT09ICdhbmltX2hlcm9faWRsZScpIHtcbiAgICAgIHRoaXMucGxheWVyU3ByaXRlLnBsYXkoJ2FuaW1faGVyb19pZGxlJywgdHJ1ZSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5lbmVtaWVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBlID0gdGhpcy5lbmVtaWVzW2ldO1xuICAgICAgY29uc3QgYW5nID0gdGhpcy50aXRsZURlbW9QaGFzZSAqIDAuNTUgKyBlLmlkICogMS4xO1xuICAgICAgY29uc3QgdGFyZ2V0WCA9IFdPUkxEX0NFTlRFUiArIE1hdGguY29zKGFuZykgKiAyNDA7XG4gICAgICBjb25zdCB0YXJnZXRZID0gV09STERfQ0VOVEVSICsgTWF0aC5zaW4oYW5nKSAqIDE4MDtcbiAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0WCAtIGUueDtcbiAgICAgIGNvbnN0IGR5ID0gdGFyZ2V0WSAtIGUueTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcbiAgICAgIGUueCArPSAoZHggLyBkKSAqIGUuc3BlZWQgKiAwLjY1ICogZHQ7XG4gICAgICBlLnkgKz0gKGR5IC8gZCkgKiBlLnNwZWVkICogMC42NSAqIGR0O1xuICAgICAgaWYgKCFlLmlzRmx5aW5nKSB7XG4gICAgICAgIHRoaXMudGVtcFBvcy54ID0gZS54O1xuICAgICAgICB0aGlzLnRlbXBQb3MueSA9IGUueTtcbiAgICAgICAgdGhpcy50ZXJyYWluLnJlc29sdmVUZXJyYWluQ29sbGlzaW9uKHRoaXMudGVtcFBvcywgZS5yYWRpdXMgKiAwLjgsIGUuaXNBcXVhdGljKTtcbiAgICAgICAgZS54ID0gdGhpcy50ZW1wUG9zLng7XG4gICAgICAgIGUueSA9IHRoaXMudGVtcFBvcy55O1xuICAgICAgfVxuICAgICAgZS5zcHJpdGUuc2V0RmxpcFgoZHggPCAwKTtcbiAgICAgIGUuc3ByaXRlLnNldFBvc2l0aW9uKGUueCwgZS55KTtcbiAgICAgIGNvbnN0IGRlcHRoWSA9IE1hdGgucm91bmQoZS55KTtcbiAgICAgIGlmIChkZXB0aFkgIT09IGUubGFzdERlcHRoKSB7XG4gICAgICAgIGUubGFzdERlcHRoID0gZGVwdGhZO1xuICAgICAgICBlLnNwcml0ZS5zZXREZXB0aChkZXB0aFkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaW1TZWNvbmRzKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5wdXNoSHVkKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1GcmFtZSArPSAxO1xuICAgIHRoaXMudGVycmFpblJlbmRlcmVyLnVwZGF0ZShkdCk7XG4gICAgdGhpcy51cGRhdGVQbGF5ZXIoZHQpO1xuICAgIHRoaXMudXBkYXRlV2F2ZUFuZFNwYXduaW5nKGR0KTtcblxuICAgIC8vIEJ1aWxkIHNwYXRpYWwgaGFzaCBncmlkIG9uY2UgYmVmb3JlIHdlYXBvbnMgJiBwcm9qZWN0aWxlcyBxdWVyeSBpdFxuICAgIHRoaXMucmVidWlsZEVuZW15R3JpZCgpO1xuICAgIHRoaXMudXBkYXRlV2VhcG9ucyhkdCk7XG4gICAgdGhpcy51cGRhdGVQcm9qZWN0aWxlcyhkdCk7XG5cbiAgICBpZiAodGhpcy5lbmVtaWVzRGlydHkpIHtcbiAgICAgIHRoaXMuY29tcGFjdERlYWRFbmVtaWVzKCk7XG4gICAgICB0aGlzLnJlYnVpbGRFbmVteUdyaWQoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUVuZW1pZXMoZHQpO1xuICAgIGlmICh0aGlzLmVuZW1pZXNEaXJ0eSkge1xuICAgICAgdGhpcy5jb21wYWN0RGVhZEVuZW1pZXMoKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUVuZW15UHJvamVjdGlsZXMoZHQpO1xuICAgIHRoaXMudXBkYXRlUGlja3VwcyhkdCk7XG4gICAgdGhpcy51cGRhdGVFZmZlY3RzKGR0KTtcblxuICAgIHRoaXMubGFzdEh1ZFB1c2ggKz0gZHQ7XG4gICAgaWYgKHRoaXMubGFzdEh1ZFB1c2ggPj0gMC4wOCkge1xuICAgICAgdGhpcy5sYXN0SHVkUHVzaCA9IDA7XG4gICAgICB0aGlzLnB1c2hIdWQoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEVuZW15R3JpZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMuZW5lbWllcy5sZW5ndGg7XG4gICAgdGhpcy5lbmVteUdyaWQuZW5zdXJlQ2FwYWNpdHkoY291bnQpO1xuICAgIHRoaXMuZW5lbXlHcmlkLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBlID0gdGhpcy5lbmVtaWVzW2ldO1xuICAgICAgaWYgKGUuYWN0aXZlKSB7XG4gICAgICAgIHRoaXMuZW5lbXlHcmlkLmluc2VydChpLCBlLngsIGUueSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wYWN0RGVhZEVuZW1pZXMoKTogdm9pZCB7XG4gICAgbGV0IHdyaXRlID0gMDtcbiAgICBjb25zdCBhcnIgPSB0aGlzLmVuZW1pZXM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBhcnIubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSBhcnJbaV07XG4gICAgICBpZiAoZS5hY3RpdmUpIHtcbiAgICAgICAgaWYgKHdyaXRlICE9PSBpKSBhcnJbd3JpdGVdID0gZTtcbiAgICAgICAgd3JpdGUrKztcbiAgICAgIH1cbiAgICB9XG4gICAgYXJyLmxlbmd0aCA9IHdyaXRlO1xuICAgIHRoaXMuZW5lbWllc0RpcnR5ID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGdldE1vdmVtZW50VmVjdG9yKCk6IHsgbXg6IG51bWJlcjsgbXk6IG51bWJlciB9IHtcbiAgICBsZXQgbXggPSAwO1xuICAgIGxldCBteSA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzKSB7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLmxlZnQuaXNEb3duKSBteCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24pIG14ICs9IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzLnVwLmlzRG93bikgbXkgLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMuZG93bi5pc0Rvd24pIG15ICs9IDE7XG4gICAgfVxuICAgIGlmICh0aGlzLndhc2QpIHtcbiAgICAgIGlmICh0aGlzLndhc2QuQS5pc0Rvd24pIG14IC09IDE7XG4gICAgICBpZiAodGhpcy53YXNkLkQuaXNEb3duKSBteCArPSAxO1xuICAgICAgaWYgKHRoaXMud2FzZC5XLmlzRG93bikgbXkgLT0gMTtcbiAgICAgIGlmICh0aGlzLndhc2QuUy5pc0Rvd24pIG15ICs9IDE7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuam95QWN0aXZlKSB7XG4gICAgICBjb25zdCBkeCA9IHRoaXMuam95Q3VyclggLSB0aGlzLmpveU9yaWdpblg7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuam95Q3VyclkgLSB0aGlzLmpveU9yaWdpblk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiA2KSB7XG4gICAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbigxLCBkaXN0IC8gNDgpO1xuICAgICAgICBteCA9IChkeCAvIGRpc3QpICogY2xhbXBlZDtcbiAgICAgICAgbXkgPSAoZHkgLyBkaXN0KSAqIGNsYW1wZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZ3AgPSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG4gICAgaWYgKE1hdGguYWJzKGdwLngpID4gMC4xIHx8IE1hdGguYWJzKGdwLnkpID4gMC4xKSB7XG4gICAgICBteCA9IGdwLng7XG4gICAgICBteSA9IGdwLnk7XG4gICAgfVxuXG4gICAgY29uc3QgbGVuU3EgPSBteCAqIG14ICsgbXkgKiBteTtcbiAgICBpZiAobGVuU3EgPiAxKSB7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLnNxcnQobGVuU3EpO1xuICAgICAgbXggLz0gbGVuO1xuICAgICAgbXkgLz0gbGVuO1xuICAgIH1cbiAgICB0aGlzLm1vdmVWZWMubXggPSBteDtcbiAgICB0aGlzLm1vdmVWZWMubXkgPSBteTtcbiAgICByZXR1cm4gdGhpcy5tb3ZlVmVjO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQbGF5ZXIoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgbXgsIG15IH0gPSB0aGlzLmdldE1vdmVtZW50VmVjdG9yKCk7XG4gICAgY29uc3QgbW92aW5nID0gbXggKiBteCArIG15ICogbXkgPiAwLjAwMjU7XG4gICAgY29uc3Qgb25Sb2FkID0gdGhpcy50ZXJyYWluLmlzUm9hZE9yQnJpZGdlQXQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIGNvbnN0IHRlcnJhaW5TcGVlZE11bHQgPSBvblJvYWQgPyAxLjE1IDogMS4wO1xuXG4gICAgaWYgKG1vdmluZykge1xuICAgICAgdGhpcy5wbGF5ZXJYICs9IG14ICogdGhpcy5zdGF0cy5tb3ZlU3BlZWQgKiB0ZXJyYWluU3BlZWRNdWx0ICogZHQ7XG4gICAgICB0aGlzLnBsYXllclkgKz0gbXkgKiB0aGlzLnN0YXRzLm1vdmVTcGVlZCAqIHRlcnJhaW5TcGVlZE11bHQgKiBkdDtcbiAgICAgIGlmIChNYXRoLmFicyhteCkgPiAwLjA1KSB7XG4gICAgICAgIHRoaXMucGxheWVyRmFjaW5nTGVmdCA9IG14IDwgMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBsYXllclggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllclgsIDkwLCBXT1JMRF9TSVpFIC0gOTApO1xuICAgIHRoaXMucGxheWVyWSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWSwgOTAsIFdPUkxEX1NJWkUgLSA5MCk7XG5cbiAgICAvLyBQdXNoIG91dCBvZiBzb2xpZCB3aWxkZXJuZXNzIHByb3BzIChzcXVhcmVkIGRpc3RhbmNlIGZpbHRlciBiZWZvcmUgc3FydClcbiAgICBjb25zdCBwUmFkID0gMTg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm9ic3RhY2xlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgb2JzID0gdGhpcy5vYnN0YWNsZXNbaV07XG4gICAgICBpZiAob2JzLnJhZGl1cyA8PSAwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wbGF5ZXJYIC0gb2JzLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIG9icy55O1xuICAgICAgY29uc3QgbWluRGlzdCA9IHBSYWQgKyBvYnMucmFkaXVzO1xuICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgIGlmIChkMiA8IG1pbkRpc3QgKiBtaW5EaXN0ICYmIGQyID4gMC4wMDAxKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZDIpO1xuICAgICAgICBjb25zdCBwdXNoID0gbWluRGlzdCAtIGRpc3Q7XG4gICAgICAgIHRoaXMucGxheWVyWCArPSAoZHggLyBkaXN0KSAqIHB1c2g7XG4gICAgICAgIHRoaXMucGxheWVyWSArPSAoZHkgLyBkaXN0KSAqIHB1c2g7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQmxvY2sgcGxheWVyIGZyb20gd2Fsa2luZyBpbnRvIGRlZXAgd2F0ZXIgKG11c3QgdXNlIGJyaWRnZXMgdG8gY3Jvc3MpXG4gICAgdGhpcy50ZW1wUG9zLnggPSB0aGlzLnBsYXllclg7XG4gICAgdGhpcy50ZW1wUG9zLnkgPSB0aGlzLnBsYXllclk7XG4gICAgdGhpcy50ZXJyYWluLnJlc29sdmVUZXJyYWluQ29sbGlzaW9uKHRoaXMudGVtcFBvcywgMTYsIGZhbHNlKTtcbiAgICB0aGlzLnBsYXllclggPSB0aGlzLnRlbXBQb3MueDtcbiAgICB0aGlzLnBsYXllclkgPSB0aGlzLnRlbXBQb3MueTtcblxuICAgIGlmICh0aGlzLnBsYXllckludnVsbiA+IDApIHRoaXMucGxheWVySW52dWxuID0gTWF0aC5tYXgoMCwgdGhpcy5wbGF5ZXJJbnZ1bG4gLSBkdCk7XG4gICAgaWYgKHRoaXMucGxheWVySGl0Rmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLnBsYXllckhpdEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5wbGF5ZXJIaXRGbGFzaCAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnBsYXllckhpdEZsYXNoID09PSAwKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChtb3ZpbmcpIHtcbiAgICAgIGlmICh0aGlzLnBsYXllclNwcml0ZS5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSAnYW5pbV9oZXJvX3dhbGsnKSB7XG4gICAgICAgIHRoaXMucGxheWVyU3ByaXRlLnBsYXkoJ2FuaW1faGVyb193YWxrJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5hbmltcy50aW1lU2NhbGUgPSBvblJvYWQgPyAxLjE1IDogMS4wO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5wbGF5ZXJTcHJpdGUuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ2FuaW1faGVyb19pZGxlJykge1xuICAgICAgICB0aGlzLnBsYXllclNwcml0ZS5wbGF5KCdhbmltX2hlcm9faWRsZScsIHRydWUpO1xuICAgICAgfVxuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUuYW5pbXMudGltZVNjYWxlID0gMS4wO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1BsYXllclZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BsYXllclZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldEZsaXBYKHRoaXMucGxheWVyRmFjaW5nTGVmdCk7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0RGVwdGgodGhpcy5wbGF5ZXJZKTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRBbHBoYSh0aGlzLnBsYXllckludnVsbiA+IDAgPyAoTWF0aC5mbG9vcih0aGlzLnBsYXllckludnVsbiAqIDIwKSAlIDIgPT09IDAgPyAwLjYgOiAxKSA6IDEpO1xuXG4gICAgdGhpcy5wbGF5ZXJTaGFkb3cuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgKyA2KTtcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXREZXB0aCh0aGlzLnBsYXllclkgLSAxKTtcblxuICAgIHRoaXMucGxheWVyTWluaUhwQmcuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkgKyAxNCk7XG4gICAgdGhpcy5wbGF5ZXJNaW5pSHBGaWxsLnNldFBvc2l0aW9uKHRoaXMucGxheWVyWCAtIDIxLCB0aGlzLnBsYXllclkgKyAxNCk7XG4gICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLnN0YXRzLmhwIC8gTWF0aC5tYXgoMSwgdGhpcy5zdGF0cy5tYXhIcCkpKTtcbiAgICB0aGlzLnBsYXllck1pbmlIcEZpbGwud2lkdGggPSA0MiAqIHJhdGlvO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXYXZlQW5kU3Bhd25pbmcoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2F2ZVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLndhdmVUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLndhdmUgKz0gMTtcbiAgICAgIHRoaXMud2F2ZVRpbWVyID0gV0FWRV9EVVJBVElPTjtcbiAgICAgIHRoaXMuc2NvcmUgKz0gTWF0aC5yb3VuZCg1MCAqIHRoaXMud2F2ZSAqIHRoaXMuc3RhdHMuZ3JlZWRNdWx0KTtcblxuICAgICAgaWYgKHRoaXMud2F2ZSAlIDUgPT09IDApIHtcbiAgICAgICAgY29uc3QgdGllciA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53YXZlIC8gNSkpO1xuICAgICAgICBjb25zdCBib3NzVGl0bGUgPSB0aGlzLmdldEJvc3NOYW1lKHRpZXIpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Jvc3MnLCA1MDApO1xuICAgICAgICB0aGlzLnVpLnNob3dXYXZlQmFubmVyKGAke2Jvc3NUaXRsZX0gXHUwMEI3IFx1N0IyQyAke3RoaXMud2F2ZX0gXHU2Q0UyYCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc3Bhd25FbmVteU5lYXJQbGF5ZXIoJ2Jvc3MnLCA0NjApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy51aS5zaG93V2F2ZUJhbm5lcihgXHU3QjJDICR7dGhpcy53YXZlfSBcdTZDRTJgLCBmYWxzZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGNvbnN0IG1heEVuZW1pZXMgPSBNYXRoLm1pbihNQVhfQUNUSVZFX0VORU1JRVMsIDIwICsgdGhpcy53YXZlICogMTApO1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiB0aGlzLmVuZW1pZXMubGVuZ3RoIDwgbWF4RW5lbWllcykge1xuICAgICAgY29uc3QgaW50ZXJ2YWwgPSBNYXRoLm1heCgwLjI4LCAxLjM1IC0gdGhpcy53YXZlICogMC4wOCk7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBpbnRlcnZhbDtcblxuICAgICAgY29uc3QgYmF0Y2hTaXplID0gMSArIE1hdGguZmxvb3IodGhpcy53YXZlIC8gMikgKyAodGhpcy53YXZlID49IDUgPyAxIDogMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKGJhdGNoU2l6ZSwgNik7IGkrKykge1xuICAgICAgICBpZiAodGhpcy5lbmVtaWVzLmxlbmd0aCA+PSBtYXhFbmVtaWVzKSBicmVhaztcbiAgICAgICAgdGhpcy5zcGF3bkVuZW15TmVhclBsYXllcih0aGlzLnBpY2tFbmVteUtpbmRGb3JXYXZlKHRoaXMud2F2ZSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0Qm9zc05hbWUodGllcjogbnVtYmVyKTogc3RyaW5nIHtcbiAgICBpZiAodGllciA8PSAxKSByZXR1cm4gJ1x1N0NCRVx1ODJGMVx1OTk5Nlx1OTg4NiBcdTAwQjcgXHU4MzUyXHU5MUNFXHU3MDhFXHU5QjU0JztcbiAgICBpZiAodGllciA9PT0gMikgcmV0dXJuICdcdTZERjFcdTZFMEFcdTk3MzhcdTRFM0IgXHUwMEI3IFx1NzE5NFx1NUNBOVx1NURFOFx1NTE3RCc7XG4gICAgcmV0dXJuICdcdTY3MkJcdTY1RTVcdTk4ODZcdTRFM0IgXHUwMEI3IFx1NzBCQ1x1NzJGMVx1OUI1NFx1NzY4Nyc7XG4gIH1cblxuICBwcml2YXRlIHBpY2tFbmVteUtpbmRGb3JXYXZlKHdhdmU6IG51bWJlcik6IEVuZW15S2luZCB7XG4gICAgY29uc3QgciA9IE1hdGgucmFuZG9tKCk7XG4gICAgaWYgKHdhdmUgPD0gMSkgcmV0dXJuIHIgPCAwLjIyID8gJ3dhdGVyX3NwaXJpdCcgOiAnc2xpbWUnO1xuICAgIGlmICh3YXZlID09PSAyKSB7XG4gICAgICAvLyBJbnRyb2R1Y2UgZmFzdCBiYXRzIChcdTVGRUJcdTkwMUZcdTVDMEZcdTYwMkEpIGVhcmx5IGZvciBwYWNlIGNvbnRyYXN0XG4gICAgICBpZiAociA8IDAuMTgpIHJldHVybiAnd2F0ZXJfc3Bpcml0JztcbiAgICAgIGlmIChyIDwgMC40MikgcmV0dXJuICdiYXQnO1xuICAgICAgaWYgKHIgPCAwLjgwKSByZXR1cm4gJ3NsaW1lJztcbiAgICAgIHJldHVybiAnZ29ibGluJztcbiAgICB9XG4gICAgaWYgKHdhdmUgPT09IDMpIHtcbiAgICAgIC8vIEludHJvZHVjZSBsYW5kIHJhbmdlZCBjYXN0ZXJzIChcdThGRENcdTdBMEJcdTYwMkEpXG4gICAgICBpZiAociA8IDAuMTYpIHJldHVybiAnd2F0ZXJfc3Bpcml0JztcbiAgICAgIGlmIChyIDwgMC4zNCkgcmV0dXJuICdjYXN0ZXInO1xuICAgICAgaWYgKHIgPCAwLjU4KSByZXR1cm4gJ2JhdCc7XG4gICAgICBpZiAociA8IDAuNzgpIHJldHVybiAnZ29ibGluJztcbiAgICAgIHJldHVybiAnc2xpbWUnO1xuICAgIH1cbiAgICBpZiAod2F2ZSA9PT0gNCkge1xuICAgICAgLy8gSW50cm9kdWNlIHRhbmt5IHNrZWxldG9uIGJydXRlcyAoXHU4ODQwXHU1MzlBXHU1OTI3XHU2MDJBKVxuICAgICAgaWYgKHIgPCAwLjE2KSByZXR1cm4gJ3dhdGVyX3NwaXJpdCc7XG4gICAgICBpZiAociA8IDAuMzYpIHJldHVybiAnY2FzdGVyJztcbiAgICAgIGlmIChyIDwgMC41NikgcmV0dXJuICdza2VsZXRvbic7XG4gICAgICBpZiAociA8IDAuODApIHJldHVybiAnYmF0JztcbiAgICAgIHJldHVybiAnZ29ibGluJztcbiAgICB9XG4gICAgLy8gV2F2ZSA1KzogZnVsbCBtaXhlZCBob3JkZSAoZmFzdCBiYXRzLCB0YW5reSBza2VsZXRvbnMsIGxhbmQgJiB3YXRlciByYW5nZWQsIGFnaWxlIGdvYmxpbnMpXG4gICAgaWYgKHIgPCAwLjE2KSByZXR1cm4gJ3dhdGVyX3NwaXJpdCc7XG4gICAgaWYgKHIgPCAwLjM2KSByZXR1cm4gJ2Nhc3Rlcic7XG4gICAgaWYgKHIgPCAwLjU4KSByZXR1cm4gJ3NrZWxldG9uJztcbiAgICBpZiAociA8IDAuODIpIHJldHVybiAnYmF0JztcbiAgICByZXR1cm4gJ2dvYmxpbic7XG4gIH1cblxuICBwcml2YXRlIGV2aWN0RmFydGhlc3RSZWd1bGFyRW5lbXkoKTogYm9vbGVhbiB7XG4gICAgbGV0IGZhcnRoZXN0SWR4ID0gLTE7XG4gICAgbGV0IGZhcnRoZXN0RDIgPSAtMTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZW5lbWllcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpXTtcbiAgICAgIGlmICghZS5hY3RpdmUgfHwgZS5pc0Jvc3MpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHggPSBlLnggLSB0aGlzLnBsYXllclg7XG4gICAgICBjb25zdCBkeSA9IGUueSAtIHRoaXMucGxheWVyWTtcbiAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICBpZiAoZDIgPiBmYXJ0aGVzdEQyKSB7XG4gICAgICAgIGZhcnRoZXN0RDIgPSBkMjtcbiAgICAgICAgZmFydGhlc3RJZHggPSBpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZmFydGhlc3RJZHggPT09IC0xKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZXZpY3RlZCA9IHRoaXMuZW5lbWllc1tmYXJ0aGVzdElkeF07XG4gICAgdGhpcy5yZWxlYXNlRW5lbXlUb1Bvb2woZXZpY3RlZCk7XG4gICAgY29uc3QgbGFzdCA9IHRoaXMuZW5lbWllcy5sZW5ndGggLSAxO1xuICAgIGlmIChmYXJ0aGVzdElkeCAhPT0gbGFzdCkge1xuICAgICAgdGhpcy5lbmVtaWVzW2ZhcnRoZXN0SWR4XSA9IHRoaXMuZW5lbWllc1tsYXN0XTtcbiAgICB9XG4gICAgdGhpcy5lbmVtaWVzLnBvcCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBhY3F1aXJlRW5lbXkoXG4gICAga2luZDogRW5lbXlLaW5kLFxuICAgIHRleDogc3RyaW5nLFxuICAgIGFuaW06IHN0cmluZyxcbiAgICBzY2FsZTogbnVtYmVyLFxuICAgIGJhc2VUaW50OiBudW1iZXIgfCBudWxsLFxuICAgIGV4OiBudW1iZXIsXG4gICAgZXk6IG51bWJlcixcbiAgICBpc0Jvc3M6IGJvb2xlYW4sXG4gICAgYm9zc1RpZXI6IG51bWJlcixcbiAgKTogRW5lbXlFbnRpdHkge1xuICAgIGNvbnN0IG9yaWdpblkgPSBpc0Jvc3MgPyAwLjg4IDoga2luZCA9PT0gJ3dhdGVyX3NwaXJpdCcgPyAwLjcyIDogMC44NTtcbiAgICBjb25zdCBjcm93bkxhYmVsID0gYm9zc1RpZXIgPj0gMiA/ICdcdTI2MDUgXHU2REYxXHU2RTBBXHU5NzM4XHU0RTNCIFx1MjYwNScgOiAnXHUyNjA1IFx1N0NCRVx1ODJGMVx1OTk5Nlx1OTg4NiBcdTI2MDUnO1xuICAgIGNvbnN0IHBvb2xlZCA9IHRoaXMuZW5lbXlQb29sLnBvcCgpO1xuICAgIGlmIChwb29sZWQpIHtcbiAgICAgIHBvb2xlZC5zcHJpdGUuc2V0VGV4dHVyZSh0ZXgsIDApO1xuICAgICAgcG9vbGVkLnNwcml0ZS5zZXRPcmlnaW4oMC41LCBvcmlnaW5ZKTtcbiAgICAgIHBvb2xlZC5zcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgICAgcG9vbGVkLnNwcml0ZS5zZXRQb3NpdGlvbihleCwgZXkpO1xuICAgICAgY29uc3QgZGVwdGhZID0gTWF0aC5yb3VuZChleSk7XG4gICAgICBwb29sZWQuc3ByaXRlLnNldERlcHRoKGRlcHRoWSk7XG4gICAgICBwb29sZWQubGFzdERlcHRoID0gZGVwdGhZO1xuICAgICAgaWYgKGJhc2VUaW50ICE9PSBudWxsKSB7XG4gICAgICAgIHBvb2xlZC5zcHJpdGUuc2V0VGludChiYXNlVGludCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwb29sZWQuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgICAgcG9vbGVkLnNwcml0ZS5zZXRBY3RpdmUodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHBvb2xlZC5zcHJpdGUucGxheShhbmltLCB0cnVlKTtcblxuICAgICAgcG9vbGVkLmhwQmcuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWN0aXZlKCFpc0Jvc3MpO1xuICAgICAgcG9vbGVkLmhwRmlsbC5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBY3RpdmUoIWlzQm9zcyk7XG4gICAgICBwb29sZWQuaHBGaWxsLndpZHRoID0gMjg7XG5cbiAgICAgIGlmIChpc0Jvc3MpIHtcbiAgICAgICAgaWYgKCFwb29sZWQuYXVyYSkge1xuICAgICAgICAgIHBvb2xlZC5hdXJhID0gdGhpcy5hZGQuY2lyY2xlKGV4LCBleSAtIDE0LCA1MiwgMHhmZjVhMWYsIDAuMjIpO1xuICAgICAgICAgIHBvb2xlZC5hdXJhLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZkMjRjLCAwLjkpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHBvb2xlZC5hdXJhLnNldFBvc2l0aW9uKGV4LCBleSAtIDE0KTtcbiAgICAgICAgICBwb29sZWQuYXVyYS5zZXRTY2FsZSgxKTtcbiAgICAgICAgICBwb29sZWQuYXVyYS5zZXRBY3RpdmUodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgICBwb29sZWQuYXVyYS5zZXREZXB0aChkZXB0aFkgLSAyKTtcblxuICAgICAgICBpZiAoIXBvb2xlZC5ib3NzQ3Jvd24pIHtcbiAgICAgICAgICBwb29sZWQuYm9zc0Nyb3duID0gdGhpcy5hZGQudGV4dChleCwgZXkgLSA4NiwgY3Jvd25MYWJlbCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIFwiTm90byBTYW5zIFNDXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZkMjRjJyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMyYjA5MDAnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBvb2xlZC5ib3NzQ3Jvd24uc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgICBwb29sZWQuYm9zc0Nyb3duLnNldERlcHRoKDEwMDAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBwb29sZWQuYm9zc0Nyb3duLnNldFRleHQoY3Jvd25MYWJlbCk7XG4gICAgICAgICAgcG9vbGVkLmJvc3NDcm93bi5zZXRQb3NpdGlvbihleCwgZXkgLSA4Nik7XG4gICAgICAgICAgcG9vbGVkLmJvc3NDcm93bi5zZXRBY3RpdmUodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKHBvb2xlZC5hdXJhKSBwb29sZWQuYXVyYS5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBpZiAocG9vbGVkLmJvc3NDcm93bikgcG9vbGVkLmJvc3NDcm93bi5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuXG4gICAgICBwb29sZWQua2luZCA9IGtpbmQ7XG4gICAgICBwb29sZWQuYmFzZVRpbnQgPSBiYXNlVGludDtcbiAgICAgIHBvb2xlZC5ib3NzVGllciA9IGJvc3NUaWVyO1xuICAgICAgcmV0dXJuIHBvb2xlZDtcbiAgICB9XG5cbiAgICBjb25zdCBkZXB0aFkgPSBNYXRoLnJvdW5kKGV5KTtcbiAgICBsZXQgYXVyYTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBib3NzQ3Jvd246IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKGlzQm9zcykge1xuICAgICAgYXVyYSA9IHRoaXMuYWRkLmNpcmNsZShleCwgZXkgLSAxNCwgNTIsIDB4ZmY1YTFmLCAwLjIyKTtcbiAgICAgIGF1cmEuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmQyNGMsIDAuOSk7XG4gICAgICBhdXJhLnNldERlcHRoKGRlcHRoWSAtIDIpO1xuXG4gICAgICBib3NzQ3Jvd24gPSB0aGlzLmFkZC50ZXh0KGV4LCBleSAtIDg2LCBjcm93bkxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBcIk5vdG8gU2FucyBTQ1wiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDI0YycsXG4gICAgICAgIHN0cm9rZTogJyMyYjA5MDAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KTtcbiAgICAgIGJvc3NDcm93bi5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgYm9zc0Nyb3duLnNldERlcHRoKDEwMDAxKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoZXgsIGV5LCB0ZXgsIDApO1xuICAgIHNwcml0ZS5zZXRPcmlnaW4oMC41LCBvcmlnaW5ZKTtcbiAgICBzcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgIHNwcml0ZS5zZXREZXB0aChkZXB0aFkpO1xuICAgIGlmIChiYXNlVGludCAhPT0gbnVsbCkge1xuICAgICAgc3ByaXRlLnNldFRpbnQoYmFzZVRpbnQpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIH1cbiAgICBzcHJpdGUucGxheShhbmltKTtcblxuICAgIGNvbnN0IGhwQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoZXgsIGV5IC0gMzgsIDMwLCA0LCAweDEwMGMxOCwgMC44NSk7XG4gICAgaHBCZy5zZXREZXB0aCg5OTkwKTtcbiAgICBocEJnLnNldFZpc2libGUoZmFsc2UpLnNldEFjdGl2ZSghaXNCb3NzKTtcbiAgICBjb25zdCBocEZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoZXggLSAxNCwgZXkgLSAzOCwgMjgsIDIsIDB4ZmY0ZDVhLCAxKTtcbiAgICBocEZpbGwuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgaHBGaWxsLnNldERlcHRoKDk5OTEpO1xuICAgIGhwRmlsbC5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBY3RpdmUoIWlzQm9zcyk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgaWQ6IDAsXG4gICAgICBhaUJhdGNoOiAwLFxuICAgICAga2luZCxcbiAgICAgIHg6IGV4LFxuICAgICAgeTogZXksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgaHA6IDEsXG4gICAgICBtYXhIcDogMSxcbiAgICAgIHNwZWVkOiAwLFxuICAgICAgZGFtYWdlOiAwLFxuICAgICAgcmFkaXVzOiAxNixcbiAgICAgIGJhc2VTY2FsZTogc2NhbGUsXG4gICAgICBiYXNlVGludCxcbiAgICAgIHhwVmFsdWU6IDAsXG4gICAgICBnb2xkQ2hhbmNlOiAwLFxuICAgICAgc2NvcmVWYWx1ZTogMCxcbiAgICAgIGlzQm9zcyxcbiAgICAgIGJvc3NUaWVyLFxuICAgICAgaXNBcXVhdGljOiBmYWxzZSxcbiAgICAgIGlzUmFuZ2VkOiBmYWxzZSxcbiAgICAgIGlzRmx5aW5nOiBmYWxzZSxcbiAgICAgIGZsYXNoVGltZXI6IDAsXG4gICAgICBrbm9ja1Z4OiAwLFxuICAgICAga25vY2tWeTogMCxcbiAgICAgIGRhc2hUaW1lcjogMCxcbiAgICAgIGRhc2hDb29sZG93bjogNC41LFxuICAgICAgYXR0YWNrQ29vbGRvd246IDIuMCxcbiAgICAgIHN0cmFmZURpcjogMSxcbiAgICAgIGxhc3REZXB0aDogZGVwdGhZLFxuICAgICAgc3ByaXRlLFxuICAgICAgYXVyYSxcbiAgICAgIGJvc3NDcm93bixcbiAgICAgIGhwQmcsXG4gICAgICBocEZpbGwsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsZWFzZUVuZW15VG9Qb29sKGU6IEVuZW15RW50aXR5KTogdm9pZCB7XG4gICAgZS5hY3RpdmUgPSBmYWxzZTtcbiAgICBlLnNwcml0ZS5zdG9wKCk7XG4gICAgZS5zcHJpdGUuc2V0QWN0aXZlKGZhbHNlKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBlLmhwQmcuc2V0QWN0aXZlKGZhbHNlKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBlLmhwRmlsbC5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGlmIChlLmF1cmEpIHtcbiAgICAgIGUuYXVyYS5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICBpZiAoZS5ib3NzQ3Jvd24pIHtcbiAgICAgIGUuYm9zc0Nyb3duLnNldEFjdGl2ZShmYWxzZSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuZW5lbXlQb29sLnB1c2goZSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRW5lbXlOZWFyUGxheWVyKHJlcXVlc3RlZEtpbmQ6IEVuZW15S2luZCwgY3VzdG9tRGlzdD86IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZW1pZXMubGVuZ3RoID49IE1BWF9BQ1RJVkVfRU5FTUlFUykge1xuICAgICAgaWYgKHJlcXVlc3RlZEtpbmQgIT09ICdib3NzJykgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLmV2aWN0RmFydGhlc3RSZWd1bGFyRW5lbXkoKSkgcmV0dXJuO1xuICAgIH1cblxuICAgIGxldCBraW5kOiBFbmVteUtpbmQgPSByZXF1ZXN0ZWRLaW5kO1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNvbnN0IGhhbGZEaWFnID0gTWF0aC5oeXBvdChjYW0ud2lkdGggfHwgOTYwLCBjYW0uaGVpZ2h0IHx8IDY0MCkgKiAwLjU2O1xuICAgIGNvbnN0IGRpc3QgPSBjdXN0b21EaXN0ID8/IE1hdGgubWF4KDM4MCwgaGFsZkRpYWcgKyA0MCArIE1hdGgucmFuZG9tKCkgKiA5MCk7XG5cbiAgICBsZXQgZXggPSAwO1xuICAgIGxldCBleSA9IDA7XG5cbiAgICBpZiAoa2luZCA9PT0gJ3dhdGVyX3NwaXJpdCcpIHtcbiAgICAgIGNvbnN0IHdhdGVyU3BvdCA9IHRoaXMudGVycmFpbi5maW5kV2F0ZXJTcGF3bk5lYXIoXG4gICAgICAgIHRoaXMucGxheWVyWCxcbiAgICAgICAgdGhpcy5wbGF5ZXJZLFxuICAgICAgICAyNDAsXG4gICAgICAgIE1hdGgubWF4KDU4MCwgZGlzdCArIDE0MCksXG4gICAgICApO1xuICAgICAgaWYgKHdhdGVyU3BvdCkge1xuICAgICAgICBleCA9IHdhdGVyU3BvdC54O1xuICAgICAgICBleSA9IHdhdGVyU3BvdC55O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gTm8gd2F0ZXIgbmVhcmJ5IFx1MjAxNCBmYWxsIGJhY2sgdG8gYSBsYW5kIHJhbmdlZC9tZWxlZSBtb25zdGVyIHNvIHdhdmUgZGVuc2l0eSBzdGF5cyBjb25zaXN0ZW50XG4gICAgICAgIGtpbmQgPSB0aGlzLndhdmUgPj0gMyA/ICdjYXN0ZXInIDogdGhpcy53YXZlID49IDIgPyAnZ29ibGluJyA6ICdzbGltZSc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGtpbmQgIT09ICd3YXRlcl9zcGlyaXQnKSB7XG4gICAgICBjb25zdCBpc0ZseWluZyA9IGtpbmQgPT09ICdiYXQnO1xuICAgICAgbGV0IGZvdW5kID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IDg7IGF0dGVtcHQrKykge1xuICAgICAgICBjb25zdCBhbmdsZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgICAgY29uc3QgY3ggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllclggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LCA4MCwgV09STERfU0laRSAtIDgwKTtcbiAgICAgICAgY29uc3QgY3kgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnBsYXllclkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LCA4MCwgV09STERfU0laRSAtIDgwKTtcbiAgICAgICAgaWYgKGlzRmx5aW5nIHx8ICF0aGlzLnRlcnJhaW4uaXNXYXRlckF0KGN4LCBjeSkpIHtcbiAgICAgICAgICBleCA9IGN4O1xuICAgICAgICAgIGV5ID0gY3k7XG4gICAgICAgICAgZm91bmQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWZvdW5kKSB7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnRlbXBQb3MueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsIDgwLCBXT1JMRF9TSVpFIC0gODApO1xuICAgICAgICB0aGlzLnRlbXBQb3MueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyWSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsIDgwLCBXT1JMRF9TSVpFIC0gODApO1xuICAgICAgICB0aGlzLnRlcnJhaW4ucmVzb2x2ZVRlcnJhaW5Db2xsaXNpb24odGhpcy50ZW1wUG9zLCAyNCwgZmFsc2UpO1xuICAgICAgICBleCA9IHRoaXMudGVtcFBvcy54O1xuICAgICAgICBleSA9IHRoaXMudGVtcFBvcy55O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJhbGFuY2VkIHdhdmUgc2NhbGluZyAoV2F2ZXMgMS0xMDogdGVuc2UgeWV0IGJlYXRhYmxlIHdpdGggbm9ybWFsIHVwZ3JhZGUgcHJvZ3Jlc3Npb24pXG4gICAgY29uc3QgaHBTY2FsZSA9IDEgKyAodGhpcy53YXZlIC0gMSkgKiAwLjI2ICsgTWF0aC5tYXgoMCwgdGhpcy53YXZlIC0gNikgKiAwLjA4O1xuICAgIGNvbnN0IGRtZ1NjYWxlID0gMSArICh0aGlzLndhdmUgLSAxKSAqIDAuMDg7XG4gICAgY29uc3Qgc3BkU2NhbGUgPSAxICsgTWF0aC5taW4oMC40NSwgKHRoaXMud2F2ZSAtIDEpICogMC4wNCk7XG5cbiAgICBsZXQgdGV4ID0gJ3NsaW1lX21vdmUnO1xuICAgIGxldCBhbmltID0gJ2FuaW1fc2xpbWVfbW92ZSc7XG4gICAgbGV0IHNjYWxlID0gMC4xODU7XG4gICAgbGV0IGJhc2VUaW50OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmFzZUhwID0gMjI7XG4gICAgbGV0IGJhc2VTcGVlZCA9IDc0O1xuICAgIGxldCBiYXNlRGFtYWdlID0gODtcbiAgICBsZXQgcmFkaXVzID0gMTY7XG4gICAgbGV0IHhwVmFsdWUgPSAzO1xuICAgIGxldCBnb2xkQ2hhbmNlID0gMC4yMjtcbiAgICBsZXQgc2NvcmVWYWx1ZSA9IDE1O1xuICAgIGxldCBpc0Jvc3MgPSBmYWxzZTtcbiAgICBsZXQgYm9zc1RpZXIgPSAwO1xuICAgIGNvbnN0IGlzQXF1YXRpYyA9IGtpbmQgPT09ICd3YXRlcl9zcGlyaXQnO1xuICAgIGNvbnN0IGlzUmFuZ2VkID0ga2luZCA9PT0gJ3dhdGVyX3NwaXJpdCcgfHwga2luZCA9PT0gJ2Nhc3Rlcic7XG4gICAgY29uc3QgaXNGbHlpbmcgPSBraW5kID09PSAnYmF0JztcblxuICAgIGlmIChraW5kID09PSAnZ29ibGluJykge1xuICAgICAgdGV4ID0gJ2dvYmxpbl93YWxrJztcbiAgICAgIGFuaW0gPSAnYW5pbV9nb2JsaW5fd2Fsayc7XG4gICAgICBzY2FsZSA9IDAuMjtcbiAgICAgIGJhc2VIcCA9IDMyO1xuICAgICAgYmFzZVNwZWVkID0gMTA0O1xuICAgICAgYmFzZURhbWFnZSA9IDEwO1xuICAgICAgcmFkaXVzID0gMTc7XG4gICAgICB4cFZhbHVlID0gNTtcbiAgICAgIGdvbGRDaGFuY2UgPSAwLjM7XG4gICAgICBzY29yZVZhbHVlID0gMjU7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnYmF0Jykge1xuICAgICAgLy8gRmFzdCBzbWFsbCBtb25zdGVyIChcdTVGRUJcdTkwMUZcdTVDMEZcdTYwMkEpXG4gICAgICB0ZXggPSAnYmF0X2ZseSc7XG4gICAgICBhbmltID0gJ2FuaW1fYmF0X2ZseSc7XG4gICAgICBzY2FsZSA9IDAuMTk1O1xuICAgICAgYmFzZUhwID0gMTY7XG4gICAgICBiYXNlU3BlZWQgPSAxMzQ7XG4gICAgICBiYXNlRGFtYWdlID0gODtcbiAgICAgIHJhZGl1cyA9IDE0O1xuICAgICAgeHBWYWx1ZSA9IDQ7XG4gICAgICBnb2xkQ2hhbmNlID0gMC4yNDtcbiAgICAgIHNjb3JlVmFsdWUgPSAyMDtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdjYXN0ZXInKSB7XG4gICAgICAvLyBMYW5kIHJhbmdlZCBtb25zdGVyIChcdThGRENcdTdBMEJcdTYwMkEgXHUwMEI3IFx1ODM1Mlx1OTFDRVx1NjcyRlx1NThFQilcbiAgICAgIHRleCA9ICdnb2JsaW5fd2Fsayc7XG4gICAgICBhbmltID0gJ2FuaW1fZ29ibGluX3dhbGsnO1xuICAgICAgc2NhbGUgPSAwLjIxO1xuICAgICAgYmFzZVRpbnQgPSAweGM5N2JmZjtcbiAgICAgIGJhc2VIcCA9IDI4O1xuICAgICAgYmFzZVNwZWVkID0gODA7XG4gICAgICBiYXNlRGFtYWdlID0gMTE7XG4gICAgICByYWRpdXMgPSAxNjtcbiAgICAgIHhwVmFsdWUgPSA2O1xuICAgICAgZ29sZENoYW5jZSA9IDAuMzY7XG4gICAgICBzY29yZVZhbHVlID0gMzU7XG4gICAgfSBlbHNlIGlmIChraW5kID09PSAnc2tlbGV0b24nKSB7XG4gICAgICAvLyBUYW5reSBiaWcgbW9uc3RlciAoXHU4ODQwXHU1MzlBXHU1OTI3XHU2MDJBIFx1MDBCNyBcdTkxQ0RcdTg4QzVcdTlBQjhcdTlBQTgpXG4gICAgICB0ZXggPSAnc2tlbGV0b25fd2Fsayc7XG4gICAgICBhbmltID0gJ2FuaW1fc2tlbGV0b25fd2Fsayc7XG4gICAgICBzY2FsZSA9IDAuMjY1O1xuICAgICAgYmFzZUhwID0gODI7XG4gICAgICBiYXNlU3BlZWQgPSA2ODtcbiAgICAgIGJhc2VEYW1hZ2UgPSAxNjtcbiAgICAgIHJhZGl1cyA9IDIzO1xuICAgICAgeHBWYWx1ZSA9IDEwO1xuICAgICAgZ29sZENoYW5jZSA9IDAuNTtcbiAgICAgIHNjb3JlVmFsdWUgPSA1MDtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICd3YXRlcl9zcGlyaXQnKSB7XG4gICAgICAvLyBBcXVhdGljIHJhbmdlZCBtb25zdGVyIChcdTZDMzRcdTU3REZcdThGRENcdTdBMEJcdTYwMkEpXG4gICAgICB0ZXggPSAnd2F0ZXJfc3Bpcml0X3N3aW0nO1xuICAgICAgYW5pbSA9ICdhbmltX3dhdGVyX3NwaXJpdF9zd2ltJztcbiAgICAgIHNjYWxlID0gMC4yMTU7XG4gICAgICBiYXNlSHAgPSAzNDtcbiAgICAgIGJhc2VTcGVlZCA9IDc2O1xuICAgICAgYmFzZURhbWFnZSA9IDExO1xuICAgICAgcmFkaXVzID0gMTY7XG4gICAgICB4cFZhbHVlID0gNjtcbiAgICAgIGdvbGRDaGFuY2UgPSAwLjM1O1xuICAgICAgc2NvcmVWYWx1ZSA9IDM1O1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2Jvc3MnKSB7XG4gICAgICAvLyBFbGl0ZSBNaW5pLUJvc3MgKFdhdmUgNSkgJiBBYnlzc2FsIEJvc3MgKFdhdmUgMTArKVxuICAgICAgdGV4ID0gJ2Jvc3Nfd2Fsayc7XG4gICAgICBhbmltID0gJ2FuaW1fYm9zc193YWxrJztcbiAgICAgIHNjYWxlID0gMC40O1xuICAgICAgYm9zc1RpZXIgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2F2ZSAvIDUpKTtcbiAgICAgIGJhc2VIcCA9IE1hdGgucm91bmQoMTEwMCAqIE1hdGgucG93KGJvc3NUaWVyLCAxLjM1KSk7XG4gICAgICBiYXNlU3BlZWQgPSA5NDtcbiAgICAgIGJhc2VEYW1hZ2UgPSAyMCArIGJvc3NUaWVyICogNTtcbiAgICAgIHJhZGl1cyA9IDM1O1xuICAgICAgeHBWYWx1ZSA9IDUwO1xuICAgICAgZ29sZENoYW5jZSA9IDE7XG4gICAgICBzY29yZVZhbHVlID0gNTAwICogYm9zc1RpZXI7XG4gICAgICBpc0Jvc3MgPSB0cnVlO1xuICAgIH1cblxuICAgIGNvbnN0IG1heEhwID0gTWF0aC5yb3VuZChiYXNlSHAgKiAoaXNCb3NzID8gMSA6IGhwU2NhbGUpKTtcbiAgICBjb25zdCBkYW1hZ2UgPSBNYXRoLnJvdW5kKGJhc2VEYW1hZ2UgKiAoaXNCb3NzID8gMSA6IGRtZ1NjYWxlKSk7XG4gICAgY29uc3Qgc3BlZWQgPSBiYXNlU3BlZWQgKiAoaXNCb3NzID8gTWF0aC5taW4oMS4yOCwgc3BkU2NhbGUpIDogc3BkU2NhbGUpO1xuXG4gICAgY29uc3QgZW50aXR5ID0gdGhpcy5hY3F1aXJlRW5lbXkoa2luZCwgdGV4LCBhbmltLCBzY2FsZSwgYmFzZVRpbnQsIGV4LCBleSwgaXNCb3NzLCBib3NzVGllcik7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRFbmVteUlkKys7XG4gICAgY29uc3QgZHggPSB0aGlzLnBsYXllclggLSBleDtcbiAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIGV5O1xuICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSkgfHwgMTtcblxuICAgIGVudGl0eS5hY3RpdmUgPSB0cnVlO1xuICAgIGVudGl0eS5pZCA9IGlkO1xuICAgIGVudGl0eS5haUJhdGNoID0gaWQgJiAxO1xuICAgIGVudGl0eS54ID0gZXg7XG4gICAgZW50aXR5LnkgPSBleTtcbiAgICBlbnRpdHkudnggPSAoZHggLyBkKSAqIHNwZWVkO1xuICAgIGVudGl0eS52eSA9IChkeSAvIGQpICogc3BlZWQ7XG4gICAgZW50aXR5LmhwID0gbWF4SHA7XG4gICAgZW50aXR5Lm1heEhwID0gbWF4SHA7XG4gICAgZW50aXR5LnNwZWVkID0gc3BlZWQ7XG4gICAgZW50aXR5LmRhbWFnZSA9IGRhbWFnZTtcbiAgICBlbnRpdHkucmFkaXVzID0gcmFkaXVzO1xuICAgIGVudGl0eS5iYXNlU2NhbGUgPSBzY2FsZTtcbiAgICBlbnRpdHkuYmFzZVRpbnQgPSBiYXNlVGludDtcbiAgICBlbnRpdHkueHBWYWx1ZSA9IHhwVmFsdWU7XG4gICAgZW50aXR5LmdvbGRDaGFuY2UgPSBnb2xkQ2hhbmNlO1xuICAgIGVudGl0eS5zY29yZVZhbHVlID0gc2NvcmVWYWx1ZTtcbiAgICBlbnRpdHkuaXNCb3NzID0gaXNCb3NzO1xuICAgIGVudGl0eS5ib3NzVGllciA9IGJvc3NUaWVyO1xuICAgIGVudGl0eS5pc0FxdWF0aWMgPSBpc0FxdWF0aWM7XG4gICAgZW50aXR5LmlzUmFuZ2VkID0gaXNSYW5nZWQ7XG4gICAgZW50aXR5LmlzRmx5aW5nID0gaXNGbHlpbmc7XG4gICAgZW50aXR5LmZsYXNoVGltZXIgPSAwO1xuICAgIGVudGl0eS5rbm9ja1Z4ID0gMDtcbiAgICBlbnRpdHkua25vY2tWeSA9IDA7XG4gICAgZW50aXR5LmRhc2hUaW1lciA9IDA7XG4gICAgZW50aXR5LmRhc2hDb29sZG93biA9IDQuNTtcbiAgICBlbnRpdHkuYXR0YWNrQ29vbGRvd24gPSBpc0Jvc3MgPyAzLjUgOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMS4wO1xuICAgIGVudGl0eS5zdHJhZmVEaXIgPSBpZCAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgZW50aXR5LnNwcml0ZS5zZXRGbGlwWChkeCA8IDApO1xuXG4gICAgdGhpcy5lbmVtaWVzLnB1c2goZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RFbmVteShtYXhSYW5nZTogbnVtYmVyKTogRW5lbXlFbnRpdHkgfCBudWxsIHtcbiAgICBjb25zdCBncmlkID0gdGhpcy5lbmVteUdyaWQ7XG4gICAgY29uc3QgcGN4ID0gZ3JpZC5jZWxsQ29vcmQodGhpcy5wbGF5ZXJYKTtcbiAgICBjb25zdCBwY3kgPSBncmlkLmNlbGxDb29yZCh0aGlzLnBsYXllclkpO1xuICAgIGNvbnN0IG1heFJpbmcgPSBNYXRoLmNlaWwobWF4UmFuZ2UgKiBncmlkLmludkNlbGxTaXplKSArIDE7XG4gICAgY29uc3QgY29scyA9IGdyaWQuY29scztcbiAgICBjb25zdCBjZWxsSGVhZCA9IGdyaWQuY2VsbEhlYWQ7XG4gICAgY29uc3QgbmV4dCA9IGdyaWQubmV4dDtcbiAgICBjb25zdCBlbmVtaWVzID0gdGhpcy5lbmVtaWVzO1xuXG4gICAgbGV0IGJlc3Q6IEVuZW15RW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REMiA9IG1heFJhbmdlICogbWF4UmFuZ2U7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8PSBtYXhSaW5nOyByKyspIHtcbiAgICAgIGlmIChyID49IDIgJiYgYmVzdCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBtaW5SaW5nRGlzdCA9IChyIC0gMSkgKiBncmlkLmNlbGxTaXplO1xuICAgICAgICBpZiAobWluUmluZ0Rpc3QgKiBtaW5SaW5nRGlzdCA+PSBiZXN0RDIpIGJyZWFrO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBtaW5DeCA9IE1hdGgubWF4KDAsIHBjeCAtIHIpO1xuICAgICAgY29uc3QgbWF4Q3ggPSBNYXRoLm1pbihjb2xzIC0gMSwgcGN4ICsgcik7XG4gICAgICBjb25zdCBtaW5DeSA9IE1hdGgubWF4KDAsIHBjeSAtIHIpO1xuICAgICAgY29uc3QgbWF4Q3kgPSBNYXRoLm1pbihjb2xzIC0gMSwgcGN5ICsgcik7XG5cbiAgICAgIGZvciAobGV0IGN5ID0gbWluQ3k7IGN5IDw9IG1heEN5OyBjeSsrKSB7XG4gICAgICAgIGNvbnN0IHJvd09mZiA9IGN5ICogY29scztcbiAgICAgICAgZm9yIChsZXQgY3ggPSBtaW5DeDsgY3ggPD0gbWF4Q3g7IGN4KyspIHtcbiAgICAgICAgICBpZiAociA+IDAgJiYgY3ggPiBwY3ggLSByICYmIGN4IDwgcGN4ICsgciAmJiBjeSA+IHBjeSAtIHIgJiYgY3kgPCBwY3kgKyByKSB7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgbGV0IGlkeCA9IGNlbGxIZWFkW3Jvd09mZiArIGN4XTtcbiAgICAgICAgICB3aGlsZSAoaWR4ICE9PSAtMSkge1xuICAgICAgICAgICAgY29uc3QgZSA9IGVuZW1pZXNbaWR4XTtcbiAgICAgICAgICAgIGlmIChlLmFjdGl2ZSkge1xuICAgICAgICAgICAgICBjb25zdCBkeCA9IGUueCAtIHRoaXMucGxheWVyWDtcbiAgICAgICAgICAgICAgY29uc3QgZHkgPSBlLnkgLSB0aGlzLnBsYXllclk7XG4gICAgICAgICAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHk7XG4gICAgICAgICAgICAgIGlmIChkMiA8IGJlc3REMikge1xuICAgICAgICAgICAgICAgIGJlc3REMiA9IGQyO1xuICAgICAgICAgICAgICAgIGJlc3QgPSBlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZHggPSBuZXh0W2lkeF07XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXZWFwb25zKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBoYXN0ZSA9IHRoaXMuc3RhdHMuYXR0YWNrU3BlZWRNdWx0O1xuXG4gICAgLy8gMS4gUHJpbWFyeSBXZWFwb246IEFyY2FuZSBDcm9zc2Jvd1xuICAgIHRoaXMuY3Jvc3Nib3dDb29sZG93biAtPSBkdCAqIGhhc3RlO1xuICAgIGlmICh0aGlzLmNyb3NzYm93Q29vbGRvd24gPD0gMCkge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5maW5kTmVhcmVzdEVuZW15KDUyMCAqIHRoaXMuc3RhdHMuYXJlYU11bHQpO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0aGlzLmNyb3NzYm93Q29vbGRvd24gPSAwLjU2O1xuICAgICAgICBjb25zdCBjb3VudCA9IDEgKyB0aGlzLnN0YXRzLmV4dHJhUHJvamVjdGlsZXM7XG4gICAgICAgIGNvbnN0IGJhc2VBbmdsZSA9IE1hdGguYXRhbjIodGFyZ2V0LnkgLSB0aGlzLnBsYXllclksIHRhcmdldC54IC0gdGhpcy5wbGF5ZXJYKTtcbiAgICAgICAgY29uc3Qgc3ByZWFkID0gMC4xNjtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gKGkgLSAoY291bnQgLSAxKSAvIDIpICogc3ByZWFkO1xuICAgICAgICAgIGNvbnN0IGFuZyA9IGJhc2VBbmdsZSArIG9mZnNldDtcbiAgICAgICAgICB0aGlzLnNwYXduUHJvamVjdGlsZSgnYm9sdCcsIGFuZywgNTQwLCAyMiAqIHRoaXMuc3RhdHMuYXR0YWNrTXVsdCwgMTQsIDEsIDEuMzUsIDApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2hvb3QnLCA3MCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNyb3NzYm93Q29vbGRvd24gPSAwLjE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gVW5sb2NrZWQgV2VhcG9uOiBCb29tZXJhbmcgQXhlXG4gICAgaWYgKHRoaXMuc3RhdHMuYXhlTGV2ZWwgPiAwKSB7XG4gICAgICB0aGlzLmF4ZUNvb2xkb3duIC09IGR0ICogaGFzdGU7XG4gICAgICBpZiAodGhpcy5heGVDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXhlQ29vbGRvd24gPSBNYXRoLm1heCgwLjc1LCAxLjU1IC0gdGhpcy5zdGF0cy5heGVMZXZlbCAqIDAuMTIpO1xuICAgICAgICBjb25zdCBjb3VudCA9IDEgKyBNYXRoLmZsb29yKHRoaXMuc3RhdHMuYXhlTGV2ZWwgLyAyKTtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5maW5kTmVhcmVzdEVuZW15KDQ2MCAqIHRoaXMuc3RhdHMuYXJlYU11bHQpO1xuICAgICAgICBjb25zdCBiYXNlQW5nID0gdGFyZ2V0XG4gICAgICAgICAgPyBNYXRoLmF0YW4yKHRhcmdldC55IC0gdGhpcy5wbGF5ZXJZLCB0YXJnZXQueCAtIHRoaXMucGxheWVyWClcbiAgICAgICAgICA6ICh0aGlzLnBsYXllckZhY2luZ0xlZnQgPyBNYXRoLlBJIDogMCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IGJhc2VBbmcgKyAoaSAqIE1hdGguUEkgKiAyKSAvIGNvdW50O1xuICAgICAgICAgIHRoaXMuc3Bhd25Qcm9qZWN0aWxlKFxuICAgICAgICAgICAgJ2F4ZScsXG4gICAgICAgICAgICBhbmcsXG4gICAgICAgICAgICAzNDAsXG4gICAgICAgICAgICAoMjYgKyB0aGlzLnN0YXRzLmF4ZUxldmVsICogOSkgKiB0aGlzLnN0YXRzLmF0dGFja011bHQsXG4gICAgICAgICAgICAyMiAqIHRoaXMuc3RhdHMuYXJlYU11bHQsXG4gICAgICAgICAgICA5OSxcbiAgICAgICAgICAgIDEuMjUsXG4gICAgICAgICAgICAwLFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdheGUnLCAxMjApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFVubG9ja2VkIFdlYXBvbjogRXhwbG9zaXZlIEZpcmViYWxsXG4gICAgaWYgKHRoaXMuc3RhdHMuZmlyZWJhbGxMZXZlbCA+IDApIHtcbiAgICAgIHRoaXMuZmlyZWJhbGxDb29sZG93biAtPSBkdCAqIGhhc3RlO1xuICAgICAgaWYgKHRoaXMuZmlyZWJhbGxDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZmluZE5lYXJlc3RFbmVteSg1MDAgKiB0aGlzLnN0YXRzLmFyZWFNdWx0KTtcbiAgICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICAgIHRoaXMuZmlyZWJhbGxDb29sZG93biA9IE1hdGgubWF4KDAuOTUsIDIuMCAtIHRoaXMuc3RhdHMuZmlyZWJhbGxMZXZlbCAqIDAuMTYpO1xuICAgICAgICAgIGNvbnN0IGNvdW50ID0gMSArIHRoaXMuc3RhdHMuZXh0cmFQcm9qZWN0aWxlcyArICh0aGlzLnN0YXRzLmZpcmViYWxsTGV2ZWwgPj0gNCA/IDEgOiAwKTtcbiAgICAgICAgICBjb25zdCBiYXNlQW5nID0gTWF0aC5hdGFuMih0YXJnZXQueSAtIHRoaXMucGxheWVyWSwgdGFyZ2V0LnggLSB0aGlzLnBsYXllclgpO1xuICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgYW5nID0gYmFzZUFuZyArIChpIC0gKGNvdW50IC0gMSkgLyAyKSAqIDAuMjU7XG4gICAgICAgICAgICB0aGlzLnNwYXduUHJvamVjdGlsZShcbiAgICAgICAgICAgICAgJ2ZpcmViYWxsJyxcbiAgICAgICAgICAgICAgYW5nLFxuICAgICAgICAgICAgICAzNzAsXG4gICAgICAgICAgICAgICgzNCArIHRoaXMuc3RhdHMuZmlyZWJhbGxMZXZlbCAqIDEyKSAqIHRoaXMuc3RhdHMuYXR0YWNrTXVsdCxcbiAgICAgICAgICAgICAgMTgsXG4gICAgICAgICAgICAgIDEsXG4gICAgICAgICAgICAgIDEuNCxcbiAgICAgICAgICAgICAgKDg2ICsgdGhpcy5zdGF0cy5maXJlYmFsbExldmVsICogMTIpICogdGhpcy5zdGF0cy5hcmVhTXVsdCxcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmlyZScsIDE0MCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5maXJlYmFsbENvb2xkb3duID0gMC4xNTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFVubG9ja2VkIFdlYXBvbjogSG9seSBQdWxzZSBBdXJhIChsb2NhbGl6ZWQgc3BhdGlhbCBxdWVyeSlcbiAgICBpZiAodGhpcy5zdGF0cy5wdWxzZUxldmVsID4gMCkge1xuICAgICAgdGhpcy5wdWxzZUNvb2xkb3duIC09IGR0ICogaGFzdGU7XG4gICAgICBpZiAodGhpcy5wdWxzZUNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5wdWxzZUNvb2xkb3duID0gTWF0aC5tYXgoMS4yLCAyLjQgLSB0aGlzLnN0YXRzLnB1bHNlTGV2ZWwgKiAwLjE4KTtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gKDExNSArIHRoaXMuc3RhdHMucHVsc2VMZXZlbCAqIDE4KSAqIHRoaXMuc3RhdHMuYXJlYU11bHQ7XG4gICAgICAgIGNvbnN0IGRtZyA9ICgyMCArIHRoaXMuc3RhdHMucHVsc2VMZXZlbCAqIDgpICogdGhpcy5zdGF0cy5hdHRhY2tNdWx0O1xuICAgICAgICB0aGlzLnRyaWdnZXJQdWxzZVdhdmUodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclksIHJhZGl1cywgMHg1ZWY1ZmYpO1xuXG4gICAgICAgIGNvbnN0IGdyaWQgPSB0aGlzLmVuZW15R3JpZDtcbiAgICAgICAgY29uc3QgcVIgPSByYWRpdXMgKyBNQVhfRU5FTVlfUkFESVVTO1xuICAgICAgICBjb25zdCBtaW5DeCA9IGdyaWQuY2VsbENvb3JkKHRoaXMucGxheWVyWCAtIHFSKTtcbiAgICAgICAgY29uc3QgbWF4Q3ggPSBncmlkLmNlbGxDb29yZCh0aGlzLnBsYXllclggKyBxUik7XG4gICAgICAgIGNvbnN0IG1pbkN5ID0gZ3JpZC5jZWxsQ29vcmQodGhpcy5wbGF5ZXJZIC0gcVIpO1xuICAgICAgICBjb25zdCBtYXhDeSA9IGdyaWQuY2VsbENvb3JkKHRoaXMucGxheWVyWSArIHFSKTtcbiAgICAgICAgY29uc3QgY29scyA9IGdyaWQuY29scztcbiAgICAgICAgY29uc3QgY2VsbEhlYWQgPSBncmlkLmNlbGxIZWFkO1xuICAgICAgICBjb25zdCBuZXh0ID0gZ3JpZC5uZXh0O1xuXG4gICAgICAgIGZvciAobGV0IGN5ID0gbWluQ3k7IGN5IDw9IG1heEN5OyBjeSsrKSB7XG4gICAgICAgICAgY29uc3Qgcm93T2ZmID0gY3kgKiBjb2xzO1xuICAgICAgICAgIGZvciAobGV0IGN4ID0gbWluQ3g7IGN4IDw9IG1heEN4OyBjeCsrKSB7XG4gICAgICAgICAgICBsZXQgaWR4ID0gY2VsbEhlYWRbcm93T2ZmICsgY3hdO1xuICAgICAgICAgICAgd2hpbGUgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpZHhdO1xuICAgICAgICAgICAgICBpZHggPSBuZXh0W2lkeF07XG4gICAgICAgICAgICAgIGlmICghZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICAgICAgICBjb25zdCBkeCA9IGUueCAtIHRoaXMucGxheWVyWDtcbiAgICAgICAgICAgICAgY29uc3QgZHkgPSBlLnkgLSB0aGlzLnBsYXllclk7XG4gICAgICAgICAgICAgIGNvbnN0IGhpdFIgPSByYWRpdXMgKyBlLnJhZGl1cztcbiAgICAgICAgICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgICAgICAgaWYgKGQyIDw9IGhpdFIgKiBoaXRSKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgZCA9IE1hdGguc3FydChkMikgfHwgMTtcbiAgICAgICAgICAgICAgICB0aGlzLmRhbWFnZUVuZW15KGUsIGRtZywgZHggLyBkLCBkeSAvIGQsIDIxMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduUHJvamVjdGlsZShcbiAgICBraW5kOiBXZWFwb25LaW5kLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgc3BlZWQ6IG51bWJlcixcbiAgICBkYW1hZ2U6IG51bWJlcixcbiAgICByYWRpdXM6IG51bWJlcixcbiAgICBwaWVyY2U6IG51bWJlcixcbiAgICBtYXhMaWZlOiBudW1iZXIsXG4gICAgYW9lUmFkaXVzOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGZyYW1lID0ga2luZCA9PT0gJ2JvbHQnID8gMCA6IGtpbmQgPT09ICdheGUnID8gMSA6IDI7XG4gICAgY29uc3Qgc2NhbGUgPSAoa2luZCA9PT0gJ2F4ZScgPyAwLjE4IDogMC4xNDUpICogKGtpbmQgPT09ICdib2x0JyA/IDEgOiBNYXRoLm1pbigxLjQsIHRoaXMuc3RhdHMuYXJlYU11bHQpKTtcbiAgICBjb25zdCBweCA9IHRoaXMucGxheWVyWDtcbiAgICBjb25zdCBweSA9IHRoaXMucGxheWVyWSAtIDEyO1xuICAgIGNvbnN0IGRlcHRoID0gTWF0aC5yb3VuZCh0aGlzLnBsYXllclkgKyAyMCk7XG5cbiAgICBsZXQgcHJvaiA9IHRoaXMucHJvamVjdGlsZVBvb2wucG9wKCk7XG4gICAgaWYgKHByb2opIHtcbiAgICAgIHByb2oua2luZCA9IGtpbmQ7XG4gICAgICBwcm9qLnggPSBweDtcbiAgICAgIHByb2oueSA9IHB5O1xuICAgICAgcHJvai52eCA9IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkO1xuICAgICAgcHJvai52eSA9IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkO1xuICAgICAgcHJvai5kYW1hZ2UgPSBkYW1hZ2U7XG4gICAgICBwcm9qLnJhZGl1cyA9IHJhZGl1cztcbiAgICAgIHByb2oucGllcmNlID0gcGllcmNlO1xuICAgICAgcHJvai5saWZlID0gbWF4TGlmZTtcbiAgICAgIHByb2oubWF4TGlmZSA9IG1heExpZmU7XG4gICAgICBwcm9qLmFvZVJhZGl1cyA9IGFvZVJhZGl1cztcbiAgICAgIHByb2oubGFzdERlcHRoID0gZGVwdGg7XG4gICAgICBwcm9qLmhpdElkcy5jbGVhcigpO1xuICAgICAgcHJvai5zcHJpdGUuc2V0RnJhbWUoZnJhbWUpO1xuICAgICAgcHJvai5zcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgICAgcHJvai5zcHJpdGUuc2V0Um90YXRpb24oYW5nbGUpO1xuICAgICAgcHJvai5zcHJpdGUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIHByb2ouc3ByaXRlLnNldERlcHRoKGRlcHRoKTtcbiAgICAgIHByb2ouc3ByaXRlLnNldEFjdGl2ZSh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUocHgsIHB5LCAncHJvamVjdGlsZXNfc2hlZXQnLCBmcmFtZSk7XG4gICAgICBzcHJpdGUuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgICBzcHJpdGUuc2V0Um90YXRpb24oYW5nbGUpO1xuICAgICAgc3ByaXRlLnNldERlcHRoKGRlcHRoKTtcblxuICAgICAgcHJvaiA9IHtcbiAgICAgICAga2luZCxcbiAgICAgICAgeDogcHgsXG4gICAgICAgIHk6IHB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgZGFtYWdlLFxuICAgICAgICByYWRpdXMsXG4gICAgICAgIHBpZXJjZSxcbiAgICAgICAgbGlmZTogbWF4TGlmZSxcbiAgICAgICAgbWF4TGlmZSxcbiAgICAgICAgYW9lUmFkaXVzLFxuICAgICAgICBsYXN0RGVwdGg6IGRlcHRoLFxuICAgICAgICBoaXRJZHM6IG5ldyBTZXQ8bnVtYmVyPigpLFxuICAgICAgICBzcHJpdGUsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHRoaXMucHJvamVjdGlsZXMucHVzaChwcm9qKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsZWFzZVByb2plY3RpbGVUb1Bvb2wocDogUHJvamVjdGlsZUVudGl0eSk6IHZvaWQge1xuICAgIHAuaGl0SWRzLmNsZWFyKCk7XG4gICAgcC5zcHJpdGUuc2V0QWN0aXZlKGZhbHNlKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnByb2plY3RpbGVQb29sLnB1c2gocCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRW5lbXlQcm9qZWN0aWxlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBzcGVlZDogbnVtYmVyLFxuICAgIGRhbWFnZTogbnVtYmVyLFxuICAgIHRpbnRDb2xvcjogbnVtYmVyIHwgbnVsbCA9IG51bGwsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZW15UHJvamVjdGlsZXMubGVuZ3RoID49IE1BWF9FTkVNWV9QUk9KRUNUSUxFUykge1xuICAgICAgY29uc3Qgb2xkZXN0ID0gdGhpcy5lbmVteVByb2plY3RpbGVzWzBdO1xuICAgICAgY29uc3QgbGFzdCA9IHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5sZW5ndGggLSAxO1xuICAgICAgaWYgKGxhc3QgPiAwKSB0aGlzLmVuZW15UHJvamVjdGlsZXNbMF0gPSB0aGlzLmVuZW15UHJvamVjdGlsZXNbbGFzdF07XG4gICAgICB0aGlzLmVuZW15UHJvamVjdGlsZXMucG9wKCk7XG4gICAgICB0aGlzLnJlbGVhc2VFbmVteVByb2plY3RpbGVUb1Bvb2wob2xkZXN0KTtcbiAgICB9XG5cbiAgICBjb25zdCBkZXB0aCA9IE1hdGgucm91bmQoeSArIDI4KTtcbiAgICBsZXQgZXAgPSB0aGlzLmVuZW15UHJvamVjdGlsZVBvb2wucG9wKCk7XG4gICAgaWYgKGVwKSB7XG4gICAgICBlcC54ID0geDtcbiAgICAgIGVwLnkgPSB5O1xuICAgICAgZXAudnggPSBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZDtcbiAgICAgIGVwLnZ5ID0gTWF0aC5zaW4oYW5nbGUpICogc3BlZWQ7XG4gICAgICBlcC5kYW1hZ2UgPSBkYW1hZ2U7XG4gICAgICBlcC5yYWRpdXMgPSA5O1xuICAgICAgZXAubGlmZSA9IDIuNDtcbiAgICAgIGVwLm1heExpZmUgPSAyLjQ7XG4gICAgICBlcC5sYXN0RGVwdGggPSBkZXB0aDtcbiAgICAgIGVwLnNwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgIGVwLnNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSk7XG4gICAgICBlcC5zcHJpdGUuc2V0RGVwdGgoZGVwdGgpO1xuICAgICAgaWYgKHRpbnRDb2xvciAhPT0gbnVsbCkge1xuICAgICAgICBlcC5zcHJpdGUuc2V0VGludCh0aW50Q29sb3IpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXAuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuICAgICAgZXAuc3ByaXRlLnNldEFjdGl2ZSh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoeCwgeSwgJ3dhdGVyX2JvbHQnKTtcbiAgICAgIHNwcml0ZS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgc3ByaXRlLnNldFNjYWxlKDAuMTE1KTtcbiAgICAgIHNwcml0ZS5zZXRSb3RhdGlvbihhbmdsZSk7XG4gICAgICBzcHJpdGUuc2V0RGVwdGgoZGVwdGgpO1xuICAgICAgaWYgKHRpbnRDb2xvciAhPT0gbnVsbCkge1xuICAgICAgICBzcHJpdGUuc2V0VGludCh0aW50Q29sb3IpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgfVxuXG4gICAgICBlcCA9IHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGRhbWFnZSxcbiAgICAgICAgcmFkaXVzOiA5LFxuICAgICAgICBsaWZlOiAyLjQsXG4gICAgICAgIG1heExpZmU6IDIuNCxcbiAgICAgICAgbGFzdERlcHRoOiBkZXB0aCxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLmVuZW15UHJvamVjdGlsZXMucHVzaChlcCk7XG4gIH1cblxuICBwcml2YXRlIHJlbGVhc2VFbmVteVByb2plY3RpbGVUb1Bvb2woZXA6IEVuZW15UHJvamVjdGlsZUVudGl0eSk6IHZvaWQge1xuICAgIGVwLnNwcml0ZS5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZW5lbXlQcm9qZWN0aWxlUG9vbC5wdXNoKGVwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW5lbXlQcm9qZWN0aWxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZXAgPSB0aGlzLmVuZW15UHJvamVjdGlsZXNbaV07XG4gICAgICBlcC5saWZlIC09IGR0O1xuICAgICAgaWYgKGVwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnJlbGVhc2VFbmVteVByb2plY3RpbGVUb1Bvb2woZXApO1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5lbmVteVByb2plY3RpbGVzLmxlbmd0aCAtIDE7XG4gICAgICAgIGlmIChpICE9PSBsYXN0KSB0aGlzLmVuZW15UHJvamVjdGlsZXNbaV0gPSB0aGlzLmVuZW15UHJvamVjdGlsZXNbbGFzdF07XG4gICAgICAgIHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5wb3AoKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGVwLnggKz0gZXAudnggKiBkdDtcbiAgICAgIGVwLnkgKz0gZXAudnkgKiBkdDtcbiAgICAgIGVwLnNwcml0ZS5zZXRQb3NpdGlvbihlcC54LCBlcC55KTtcbiAgICAgIGNvbnN0IGRlcHRoID0gTWF0aC5yb3VuZChlcC55ICsgMjgpO1xuICAgICAgaWYgKGRlcHRoICE9PSBlcC5sYXN0RGVwdGgpIHtcbiAgICAgICAgZXAubGFzdERlcHRoID0gZGVwdGg7XG4gICAgICAgIGVwLnNwcml0ZS5zZXREZXB0aChkZXB0aCk7XG4gICAgICB9XG5cbiAgICAgIGxldCBoaXQgPSBmYWxzZTtcbiAgICAgIC8vIENoZWNrIHBsYXllciBoaXRcbiAgICAgIGNvbnN0IHBkeCA9IHRoaXMucGxheWVyWCAtIGVwLng7XG4gICAgICBjb25zdCBwZHkgPSB0aGlzLnBsYXllclkgLSAxMCAtIGVwLnk7XG4gICAgICBjb25zdCBoaXRSID0gZXAucmFkaXVzICsgMTU7XG4gICAgICBpZiAocGR4ICogcGR4ICsgcGR5ICogcGR5IDw9IGhpdFIgKiBoaXRSKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclB1bHNlV2F2ZShlcC54LCBlcC55LCAzMiwgMHg0ZGVlZWEpO1xuICAgICAgICBpZiAodGhpcy5wbGF5ZXJJbnZ1bG4gPD0gMCkge1xuICAgICAgICAgIHRoaXMuZGFtYWdlUGxheWVyKGVwLmRhbWFnZSk7XG4gICAgICAgIH1cbiAgICAgICAgaGl0ID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgc29saWQgbGFuZCBvYnN0YWNsZXNcbiAgICAgIGlmICghaGl0KSB7XG4gICAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgdGhpcy5vYnN0YWNsZXMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICBjb25zdCBvYnMgPSB0aGlzLm9ic3RhY2xlc1tqXTtcbiAgICAgICAgICBpZiAob2JzLnJhZGl1cyA8PSAwKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBvZHggPSBvYnMueCAtIGVwLng7XG4gICAgICAgICAgY29uc3Qgb2R5ID0gb2JzLnkgLSA4IC0gZXAueTtcbiAgICAgICAgICBjb25zdCBvUiA9IGVwLnJhZGl1cyArIG9icy5yYWRpdXMgKiAwLjc7XG4gICAgICAgICAgaWYgKG9keCAqIG9keCArIG9keSAqIG9keSA8PSBvUiAqIG9SKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJQdWxzZVdhdmUoZXAueCwgZXAueSwgMjIsIDB4NGRlZWVhKTtcbiAgICAgICAgICAgIGhpdCA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGhpdCkge1xuICAgICAgICB0aGlzLnJlbGVhc2VFbmVteVByb2plY3RpbGVUb1Bvb2woZXApO1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5lbmVteVByb2plY3RpbGVzLmxlbmd0aCAtIDE7XG4gICAgICAgIGlmIChpICE9PSBsYXN0KSB0aGlzLmVuZW15UHJvamVjdGlsZXNbaV0gPSB0aGlzLmVuZW15UHJvamVjdGlsZXNbbGFzdF07XG4gICAgICAgIHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5wb3AoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJQdWxzZVdhdmUoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHByOiBQdWxzZVJpbmcgfCB1bmRlZmluZWQgPSB0aGlzLnB1bHNlUmluZ1Bvb2wucG9wKCk7XG4gICAgaWYgKCFwcikge1xuICAgICAgaWYgKHRoaXMucHVsc2VSaW5ncy5sZW5ndGggPj0gTUFYX1BVTFNFX1JJTkdTKSB7XG4gICAgICAgIC8vIFJlY3ljbGUgdGhlIG9sZGVzdCBhY3RpdmUgcHVsc2UgcmluZ1xuICAgICAgICBwciA9IHRoaXMucHVsc2VSaW5nc1swXTtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMucHVsc2VSaW5ncy5sZW5ndGggLSAxO1xuICAgICAgICBpZiAobGFzdCA+IDApIHRoaXMucHVsc2VSaW5nc1swXSA9IHRoaXMucHVsc2VSaW5nc1tsYXN0XTtcbiAgICAgICAgdGhpcy5wdWxzZVJpbmdzLnBvcCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY2lyY2xlID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIDEyLCBjb2xvciwgMC4yNCk7XG4gICAgICAgIGNpcmNsZS5zZXRTdHJva2VTdHlsZSgzLCBjb2xvciwgMC45KTtcbiAgICAgICAgcHIgPSB7XG4gICAgICAgICAgY2lyY2xlLFxuICAgICAgICAgIHgsXG4gICAgICAgICAgeSxcbiAgICAgICAgICBtYXhSYWRpdXMsXG4gICAgICAgICAgbGlmZTogMC4zMixcbiAgICAgICAgICBtYXhMaWZlOiAwLjMyLFxuICAgICAgICAgIGNvbG9yLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIHByLnggPSB4O1xuICAgIHByLnkgPSB5O1xuICAgIHByLm1heFJhZGl1cyA9IG1heFJhZGl1cztcbiAgICBwci5saWZlID0gMC4zMjtcbiAgICBwci5tYXhMaWZlID0gMC4zMjtcbiAgICBwci5jb2xvciA9IGNvbG9yO1xuICAgIHByLmNpcmNsZS5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICBwci5jaXJjbGUuc2V0UmFkaXVzKDEyKTtcbiAgICBwci5jaXJjbGUuc2V0RmlsbFN0eWxlKGNvbG9yLCAwLjI0KTtcbiAgICBwci5jaXJjbGUuc2V0U3Ryb2tlU3R5bGUoMywgY29sb3IsIDAuOSk7XG4gICAgcHIuY2lyY2xlLnNldEFscGhhKDAuNzUpO1xuICAgIHByLmNpcmNsZS5zZXREZXB0aChNYXRoLnJvdW5kKHkgKyA1KSk7XG4gICAgcHIuY2lyY2xlLnNldEFjdGl2ZSh0cnVlKS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5wdWxzZVJpbmdzLnB1c2gocHIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWxlYXNlUHVsc2VSaW5nVG9Qb29sKHByOiBQdWxzZVJpbmcpOiB2b2lkIHtcbiAgICBwci5jaXJjbGUuc2V0QWN0aXZlKGZhbHNlKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnB1bHNlUmluZ1Bvb2wucHVzaChwcik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByb2plY3RpbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBncmlkID0gdGhpcy5lbmVteUdyaWQ7XG4gICAgY29uc3QgY29scyA9IGdyaWQuY29scztcbiAgICBjb25zdCBjZWxsSGVhZCA9IGdyaWQuY2VsbEhlYWQ7XG4gICAgY29uc3QgbmV4dCA9IGdyaWQubmV4dDtcblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnByb2plY3RpbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9qZWN0aWxlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnJlbGVhc2VQcm9qZWN0aWxlVG9Qb29sKHApO1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5wcm9qZWN0aWxlcy5sZW5ndGggLSAxO1xuICAgICAgICBpZiAoaSAhPT0gbGFzdCkgdGhpcy5wcm9qZWN0aWxlc1tpXSA9IHRoaXMucHJvamVjdGlsZXNbbGFzdF07XG4gICAgICAgIHRoaXMucHJvamVjdGlsZXMucG9wKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAocC5raW5kID09PSAnYXhlJykge1xuICAgICAgICBjb25zdCBwcm9ncmVzcyA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICAgIGlmIChwcm9ncmVzcyA+IDAuNDIpIHtcbiAgICAgICAgICBjb25zdCB0b1BsYXllclggPSB0aGlzLnBsYXllclggLSBwLng7XG4gICAgICAgICAgY29uc3QgdG9QbGF5ZXJZID0gdGhpcy5wbGF5ZXJZIC0gMTIgLSBwLnk7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodG9QbGF5ZXJYLCB0b1BsYXllclkpIHx8IDE7XG4gICAgICAgICAgcC52eCArPSAodG9QbGF5ZXJYIC8gZCkgKiAxMTAwICogZHQ7XG4gICAgICAgICAgcC52eSArPSAodG9QbGF5ZXJZIC8gZCkgKiAxMTAwICogZHQ7XG4gICAgICAgIH1cbiAgICAgICAgcC5zcHJpdGUucm90YXRpb24gKz0gMTMgKiBkdDtcbiAgICAgIH1cblxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICBjb25zdCBkZXB0aCA9IE1hdGgucm91bmQocC55ICsgMzApO1xuICAgICAgaWYgKGRlcHRoICE9PSBwLmxhc3REZXB0aCkge1xuICAgICAgICBwLmxhc3REZXB0aCA9IGRlcHRoO1xuICAgICAgICBwLnNwcml0ZS5zZXREZXB0aChkZXB0aCk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvY2FsaXplZCBjb2xsaXNpb24gcXVlcnkgYXJvdW5kIHByb2plY3RpbGVcbiAgICAgIGNvbnN0IHFSID0gcC5yYWRpdXMgKyBNQVhfRU5FTVlfUkFESVVTO1xuICAgICAgY29uc3QgbWluQ3ggPSBncmlkLmNlbGxDb29yZChwLnggLSBxUik7XG4gICAgICBjb25zdCBtYXhDeCA9IGdyaWQuY2VsbENvb3JkKHAueCArIHFSKTtcbiAgICAgIGNvbnN0IG1pbkN5ID0gZ3JpZC5jZWxsQ29vcmQocC55ICsgMTAgLSBxUik7XG4gICAgICBjb25zdCBtYXhDeSA9IGdyaWQuY2VsbENvb3JkKHAueSArIDEwICsgcVIpO1xuXG4gICAgICBsZXQgY29uc3VtZWQgPSBmYWxzZTtcbiAgICAgIGZvciAobGV0IGN5ID0gbWluQ3k7IGN5IDw9IG1heEN5ICYmICFjb25zdW1lZDsgY3krKykge1xuICAgICAgICBjb25zdCByb3dPZmYgPSBjeSAqIGNvbHM7XG4gICAgICAgIGZvciAobGV0IGN4ID0gbWluQ3g7IGN4IDw9IG1heEN4ICYmICFjb25zdW1lZDsgY3grKykge1xuICAgICAgICAgIGxldCBpZHggPSBjZWxsSGVhZFtyb3dPZmYgKyBjeF07XG4gICAgICAgICAgd2hpbGUgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaWR4XTtcbiAgICAgICAgICAgIGlkeCA9IG5leHRbaWR4XTtcbiAgICAgICAgICAgIGlmICghZS5hY3RpdmUgfHwgcC5oaXRJZHMuaGFzKGUuaWQpKSBjb250aW51ZTtcblxuICAgICAgICAgICAgY29uc3QgZHggPSBlLnggLSBwLng7XG4gICAgICAgICAgICBjb25zdCBkeSA9IGUueSAtIDEwIC0gcC55O1xuICAgICAgICAgICAgY29uc3QgaGl0UiA9IHAucmFkaXVzICsgZS5yYWRpdXM7XG4gICAgICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPD0gaGl0UiAqIGhpdFIpIHtcbiAgICAgICAgICAgICAgcC5oaXRJZHMuYWRkKGUuaWQpO1xuICAgICAgICAgICAgICBjb25zdCB2TGVuID0gTWF0aC5oeXBvdChwLnZ4LCBwLnZ5KSB8fCAxO1xuICAgICAgICAgICAgICBpZiAocC5raW5kID09PSAnZmlyZWJhbGwnKSB7XG4gICAgICAgICAgICAgICAgdGhpcy50cmlnZ2VyUHVsc2VXYXZlKHAueCwgcC55LCBwLmFvZVJhZGl1cywgMHhmZjc3MjIpO1xuICAgICAgICAgICAgICAgIGNvbnN0IGFvZVF1ZXJ5UiA9IHAuYW9lUmFkaXVzICsgTUFYX0VORU1ZX1JBRElVUztcbiAgICAgICAgICAgICAgICBjb25zdCBhTWluQ3ggPSBncmlkLmNlbGxDb29yZChwLnggLSBhb2VRdWVyeVIpO1xuICAgICAgICAgICAgICAgIGNvbnN0IGFNYXhDeCA9IGdyaWQuY2VsbENvb3JkKHAueCArIGFvZVF1ZXJ5Uik7XG4gICAgICAgICAgICAgICAgY29uc3QgYU1pbkN5ID0gZ3JpZC5jZWxsQ29vcmQocC55IC0gYW9lUXVlcnlSKTtcbiAgICAgICAgICAgICAgICBjb25zdCBhTWF4Q3kgPSBncmlkLmNlbGxDb29yZChwLnkgKyBhb2VRdWVyeVIpO1xuXG4gICAgICAgICAgICAgICAgZm9yIChsZXQgYWN5ID0gYU1pbkN5OyBhY3kgPD0gYU1heEN5OyBhY3krKykge1xuICAgICAgICAgICAgICAgICAgY29uc3QgYVJvd09mZiA9IGFjeSAqIGNvbHM7XG4gICAgICAgICAgICAgICAgICBmb3IgKGxldCBhY3ggPSBhTWluQ3g7IGFjeCA8PSBhTWF4Q3g7IGFjeCsrKSB7XG4gICAgICAgICAgICAgICAgICAgIGxldCBhSWR4ID0gY2VsbEhlYWRbYVJvd09mZiArIGFjeF07XG4gICAgICAgICAgICAgICAgICAgIHdoaWxlIChhSWR4ICE9PSAtMSkge1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZW5lbWllc1thSWR4XTtcbiAgICAgICAgICAgICAgICAgICAgICBhSWR4ID0gbmV4dFthSWR4XTtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoIXRhcmdldC5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGFkeCA9IHRhcmdldC54IC0gcC54O1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGFkeSA9IHRhcmdldC55IC0gcC55O1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGFIaXRSID0gcC5hb2VSYWRpdXMgKyB0YXJnZXQucmFkaXVzO1xuICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGFkMiA9IGFkeCAqIGFkeCArIGFkeSAqIGFkeTtcbiAgICAgICAgICAgICAgICAgICAgICBpZiAoYWQyIDw9IGFIaXRSICogYUhpdFIpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IGFkID0gTWF0aC5zcXJ0KGFkMikgfHwgMTtcbiAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMuZGFtYWdlRW5lbXkodGFyZ2V0LCBwLmRhbWFnZSwgYWR4IC8gYWQsIGFkeSAvIGFkLCAxNjApO1xuICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBjb25zdW1lZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgdGhpcy5kYW1hZ2VFbmVteShlLCBwLmRhbWFnZSwgcC52eCAvIHZMZW4sIHAudnkgLyB2TGVuLCAxMzApO1xuICAgICAgICAgICAgICAgIHAucGllcmNlIC09IDE7XG4gICAgICAgICAgICAgICAgaWYgKHAucGllcmNlIDw9IDApIHtcbiAgICAgICAgICAgICAgICAgIGNvbnN1bWVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY29uc3VtZWQpIHtcbiAgICAgICAgdGhpcy5yZWxlYXNlUHJvamVjdGlsZVRvUG9vbChwKTtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMucHJvamVjdGlsZXMubGVuZ3RoIC0gMTtcbiAgICAgICAgaWYgKGkgIT09IGxhc3QpIHRoaXMucHJvamVjdGlsZXNbaV0gPSB0aGlzLnByb2plY3RpbGVzW2xhc3RdO1xuICAgICAgICB0aGlzLnByb2plY3RpbGVzLnBvcCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGFtYWdlRW5lbXkoXG4gICAgZW5lbXk6IEVuZW15RW50aXR5LFxuICAgIGFtb3VudDogbnVtYmVyLFxuICAgIGRpclg6IG51bWJlcixcbiAgICBkaXJZOiBudW1iZXIsXG4gICAga25vY2tTdHJlbmd0aDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBpZiAoIWVuZW15LmFjdGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGRtZyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoYW1vdW50KSk7XG4gICAgZW5lbXkuaHAgLT0gZG1nO1xuICAgIGVuZW15LmZsYXNoVGltZXIgPSAwLjA5O1xuICAgIGVuZW15LnNwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuXG4gICAgY29uc3Qga25vY2tSZXNpc3QgPSBlbmVteS5pc0Jvc3MgPyAwLjE0IDogZW5lbXkua2luZCA9PT0gJ3NrZWxldG9uJyA/IDAuMzUgOiAxO1xuICAgIGVuZW15Lmtub2NrVnggPSBkaXJYICoga25vY2tTdHJlbmd0aCAqIGtub2NrUmVzaXN0O1xuICAgIGVuZW15Lmtub2NrVnkgPSBkaXJZICoga25vY2tTdHJlbmd0aCAqIGtub2NrUmVzaXN0O1xuXG4gICAgaWYgKCFlbmVteS5pc0Jvc3MpIHtcbiAgICAgIGVuZW15LmhwQmcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGVuZW15LmhwRmlsbC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgZW5lbXkuaHBGaWxsLndpZHRoID0gMjggKiBNYXRoLm1heCgwLCBlbmVteS5ocCAvIE1hdGgubWF4KDEsIGVuZW15Lm1heEhwKSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nTnVtYmVyKGVuZW15LngsIGVuZW15LnkgLSAyNiwgU3RyaW5nKGRtZyksIGRtZyA+PSAzNSA/ICcjZmZlOGEzJyA6ICcjZmZmZmZmJywgMC45NSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdoaXQnLCA0MCk7XG5cbiAgICBpZiAoZW5lbXkuaHAgPD0gMCkge1xuICAgICAgdGhpcy5raWxsRW5lbXkoZW5lbXkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUga2lsbEVuZW15KGVuZW15OiBFbmVteUVudGl0eSk6IHZvaWQge1xuICAgIGlmICghZW5lbXkuYWN0aXZlKSByZXR1cm47XG5cbiAgICB0aGlzLmtpbGxzICs9IDE7XG4gICAgY29uc3QgZ2FpbmVkU2NvcmUgPSBNYXRoLnJvdW5kKGVuZW15LnNjb3JlVmFsdWUgKiB0aGlzLnN0YXRzLmdyZWVkTXVsdCk7XG4gICAgdGhpcy5zY29yZSArPSBnYWluZWRTY29yZTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLmlzTmV3UmVjb3JkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyBraWxsIHNjb3JlIHBvcHVwICh1c2VzIG9iamVjdC1wb29sZWQgZmxvYXRpbmcgdGV4dClcbiAgICBpZiAoZW5lbXkuaXNCb3NzKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdOdW1iZXIoZW5lbXkueCwgZW5lbXkueSAtIDYyLCBgKyR7Z2FpbmVkU2NvcmV9XHU1MjA2YCwgJyNmZmU4NzUnLCAxLjQ1KTtcbiAgICAgIHRoaXMudHJpZ2dlclB1bHNlV2F2ZShlbmVteS54LCBlbmVteS55LCAxNDAsIDB4ZmZkMjRjKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyO1xuICAgICAgICB0aGlzLnNwYXduUGlja3VwKCdnZW1fcHVycGxlJywgZW5lbXkueCArIE1hdGguY29zKGFuZykgKiAyOCwgZW5lbXkueSArIE1hdGguc2luKGFuZykgKiAyOCwgMTIpO1xuICAgICAgfVxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgLyA2KSAqIE1hdGguUEkgKiAyICsgMC4zO1xuICAgICAgICB0aGlzLnNwYXduUGlja3VwKCdjb2luJywgZW5lbXkueCArIE1hdGguY29zKGFuZykgKiA0NCwgZW5lbXkueSArIE1hdGguc2luKGFuZykgKiA0NCwgNSk7XG4gICAgICB9XG4gICAgICB0aGlzLnVpLnNob3dXYXZlQmFubmVyKGBcdTUxRkJcdTY3NDAgJHt0aGlzLmdldEJvc3NOYW1lKGVuZW15LmJvc3NUaWVyKX1gLCBmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ051bWJlcihlbmVteS54LCBlbmVteS55IC0gNDQsIGArJHtnYWluZWRTY29yZX1cdTUyMDZgLCAnI2ZmZDI0YycsIDEuMTIpO1xuICAgICAgY29uc3QgZ2VtS2luZCA9XG4gICAgICAgIGVuZW15LmtpbmQgPT09ICdza2VsZXRvbidcbiAgICAgICAgICA/ICdnZW1fcHVycGxlJ1xuICAgICAgICAgIDogZW5lbXkua2luZCA9PT0gJ2dvYmxpbicgfHwgZW5lbXkua2luZCA9PT0gJ3dhdGVyX3NwaXJpdCcgfHwgZW5lbXkua2luZCA9PT0gJ2Nhc3RlcidcbiAgICAgICAgICAgID8gJ2dlbV9ncmVlbidcbiAgICAgICAgICAgIDogJ2dlbV9ibHVlJztcbiAgICAgIHRoaXMuc3Bhd25QaWNrdXAoZ2VtS2luZCwgZW5lbXkueCwgZW5lbXkueSwgZW5lbXkueHBWYWx1ZSk7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGVuZW15LmdvbGRDaGFuY2UpIHtcbiAgICAgICAgdGhpcy5zcGF3blBpY2t1cCgnY29pbicsIGVuZW15LnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMiwgZW5lbXkueSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIyLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbGVhc2VFbmVteVRvUG9vbChlbmVteSk7XG4gICAgdGhpcy5lbmVtaWVzRGlydHkgPSB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVFbmVtaWVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCBoYWxmRGlhZyA9IE1hdGguaHlwb3QoY2FtLndpZHRoIHx8IDk2MCwgY2FtLmhlaWdodCB8fCA2NDApICogMC41NjtcbiAgICBjb25zdCBkZXNwYXduRGlzdCA9IE1hdGgubWF4KDc2MCwgaGFsZkRpYWcgKyAzMjApO1xuICAgIGNvbnN0IGRlc3Bhd25EaXN0U3EgPSBkZXNwYXduRGlzdCAqIGRlc3Bhd25EaXN0O1xuXG4gICAgY29uc3QgYWN0aXZlQmF0Y2ggPSB0aGlzLnNpbUZyYW1lICYgMTtcbiAgICBjb25zdCBncmlkID0gdGhpcy5lbmVteUdyaWQ7XG4gICAgY29uc3QgY29scyA9IGdyaWQuY29scztcbiAgICBjb25zdCBjZWxsSGVhZCA9IGdyaWQuY2VsbEhlYWQ7XG4gICAgY29uc3QgbmV4dCA9IGdyaWQubmV4dDtcblxuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5lbmVtaWVzLmxlbmd0aDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaV07XG4gICAgICBpZiAoIWUuYWN0aXZlKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZHggPSB0aGlzLnBsYXllclggLSBlLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIGUueTtcbiAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHk7XG5cbiAgICAgIC8vIERlc3Bhd24gcmVndWxhciBtb25zdGVycyB0aGF0IGRyaWZ0IHRvbyBmYXIgb2ZmLXNjcmVlblxuICAgICAgaWYgKCFlLmlzQm9zcyAmJiBkMiA+IGRlc3Bhd25EaXN0U3EpIHtcbiAgICAgICAgdGhpcy5yZWxlYXNlRW5lbXlUb1Bvb2woZSk7XG4gICAgICAgIHRoaXMuZW5lbWllc0RpcnR5ID0gdHJ1ZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmZsYXNoVGltZXIgPiAwKSB7XG4gICAgICAgIGUuZmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIGUuZmxhc2hUaW1lciAtIGR0KTtcbiAgICAgICAgaWYgKGUuZmxhc2hUaW1lciA9PT0gMCkge1xuICAgICAgICAgIGlmIChlLmJhc2VUaW50ICE9PSBudWxsKSB7XG4gICAgICAgICAgICBlLnNwcml0ZS5zZXRUaW50KGUuYmFzZVRpbnQpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBlLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmFuZ2VkIGF0dGFja3MgKHdhdGVyX3NwaXJpdCBmaXJlcyBjeWFuIHdhdGVyIGJvbHRzOyBsYW5kIGNhc3RlciBmaXJlcyBwdXJwbGUgYXJjYW5lIGJvbHRzKVxuICAgICAgaWYgKGUuaXNSYW5nZWQpIHtcbiAgICAgICAgZS5hdHRhY2tDb29sZG93biAtPSBkdDtcbiAgICAgICAgY29uc3QgbWF4UmFuZ2UgPSBlLmlzQXF1YXRpYyA/IDQyMCA6IDM5MDtcbiAgICAgICAgaWYgKGUuYXR0YWNrQ29vbGRvd24gPD0gMCAmJiBkMiA8PSBtYXhSYW5nZSAqIG1heFJhbmdlKSB7XG4gICAgICAgICAgZS5hdHRhY2tDb29sZG93biA9IE1hdGgubWF4KDEuNiwgKGUuaXNBcXVhdGljID8gMi40NSA6IDIuNTUpIC0gdGhpcy53YXZlICogMC4wNSk7XG4gICAgICAgICAgY29uc3QgYWltQW5nbGUgPSBNYXRoLmF0YW4yKHRoaXMucGxheWVyWSAtIDEwIC0gKGUueSAtIDYpLCB0aGlzLnBsYXllclggLSBlLngpO1xuICAgICAgICAgIGNvbnN0IGJvbHRTcGVlZCA9IGUuaXNBcXVhdGljID8gMjM1IDogMjI1O1xuICAgICAgICAgIGNvbnN0IGJvbHRUaW50ID0gZS5pc0FxdWF0aWMgPyBudWxsIDogMHhkODdhZmY7XG4gICAgICAgICAgdGhpcy5zcGF3bkVuZW15UHJvamVjdGlsZShlLngsIGUueSAtIDYsIGFpbUFuZ2xlLCBib2x0U3BlZWQsIGUuZGFtYWdlLCBib2x0VGludCk7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3YXRlcl9ib2x0JywgMTYwKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmlzQm9zcykge1xuICAgICAgICAvLyBCb3NzIHBlcmlvZGljIHJhZGlhbCBmaXJlIHZvbGxleVxuICAgICAgICBlLmF0dGFja0Nvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAoZS5hdHRhY2tDb29sZG93biA8PSAwICYmIGQyIDw9IDQ1MCAqIDQ1MCkge1xuICAgICAgICAgIGUuYXR0YWNrQ29vbGRvd24gPSBNYXRoLm1heCg0LjIsIDUuOCAtIGUuYm9zc1RpZXIgKiAwLjQpO1xuICAgICAgICAgIGNvbnN0IGJhc2VBbmcgPSBNYXRoLmF0YW4yKHRoaXMucGxheWVyWSAtIDEwIC0gKGUueSAtIDEyKSwgdGhpcy5wbGF5ZXJYIC0gZS54KTtcbiAgICAgICAgICBjb25zdCBib2x0Q291bnQgPSBlLmJvc3NUaWVyID49IDIgPyA2IDogNDtcbiAgICAgICAgICBjb25zdCBzcHJlYWQgPSAwLjI0O1xuICAgICAgICAgIGNvbnN0IHZvbGxleURtZyA9IE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKGUuZGFtYWdlICogMC43MikpO1xuICAgICAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgYm9sdENvdW50OyBiKyspIHtcbiAgICAgICAgICAgIGNvbnN0IG9mZnNldCA9IChiIC0gKGJvbHRDb3VudCAtIDEpIC8gMikgKiBzcHJlYWQ7XG4gICAgICAgICAgICB0aGlzLnNwYXduRW5lbXlQcm9qZWN0aWxlKGUueCwgZS55IC0gMTIsIGJhc2VBbmcgKyBvZmZzZXQsIDI1MCwgdm9sbGV5RG1nLCAweGZmOGMyYik7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMudHJpZ2dlclB1bHNlV2F2ZShlLngsIGUueSAtIDgsIDY4LCAweGZmOGMyYik7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmaXJlJywgMjAwKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBCYXRjaGVkIEFJICYgbG9jYWxpemVkIHNwYXRpYWwgc2VwYXJhdGlvbiAoYm9zc2VzIHVwZGF0ZSBldmVyeSBmcmFtZTsgcmVndWxhciBlbmVtaWVzIGFsdGVybmF0ZSBmcmFtZXMpXG4gICAgICBpZiAoZS5pc0Jvc3MgfHwgZS5haUJhdGNoID09PSBhY3RpdmVCYXRjaCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGQyKSB8fCAxO1xuICAgICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG5cbiAgICAgICAgbGV0IHNwZWVkTXVsdCA9IDE7XG4gICAgICAgIGxldCBtb3ZlRGlyWCA9IG54O1xuICAgICAgICBsZXQgbW92ZURpclkgPSBueTtcblxuICAgICAgICBpZiAoZS5pc1JhbmdlZCkge1xuICAgICAgICAgIC8vIFJhbmdlZCBtb25zdGVycyBrZWVwIGRpc3RhbmNlICYgc3RyYWZlIGFyb3VuZCB0aGUgcGxheWVyXG4gICAgICAgICAgY29uc3QgdGFuZ1ggPSAtbnkgKiBlLnN0cmFmZURpcjtcbiAgICAgICAgICBjb25zdCB0YW5nWSA9IG54ICogZS5zdHJhZmVEaXI7XG4gICAgICAgICAgY29uc3QgZmFyRGlzdCA9IGUuaXNBcXVhdGljID8gMzEwIDogMzAwO1xuICAgICAgICAgIGNvbnN0IG5lYXJEaXN0ID0gZS5pc0FxdWF0aWMgPyAxNjUgOiAxODU7XG4gICAgICAgICAgaWYgKGRpc3QgPiBmYXJEaXN0KSB7XG4gICAgICAgICAgICBtb3ZlRGlyWCA9IG54ICogMC44NSArIHRhbmdYICogMC4zNTtcbiAgICAgICAgICAgIG1vdmVEaXJZID0gbnkgKiAwLjg1ICsgdGFuZ1kgKiAwLjM1O1xuICAgICAgICAgIH0gZWxzZSBpZiAoZGlzdCA8IG5lYXJEaXN0KSB7XG4gICAgICAgICAgICBtb3ZlRGlyWCA9IC1ueCAqIDAuNiArIHRhbmdYICogMC43NTtcbiAgICAgICAgICAgIG1vdmVEaXJZID0gLW55ICogMC42ICsgdGFuZ1kgKiAwLjc1O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtb3ZlRGlyWCA9IHRhbmdYICogMC45ICsgbnggKiAwLjE7XG4gICAgICAgICAgICBtb3ZlRGlyWSA9IHRhbmdZICogMC45ICsgbnkgKiAwLjE7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IG1MZW4gPSBNYXRoLmh5cG90KG1vdmVEaXJYLCBtb3ZlRGlyWSkgfHwgMTtcbiAgICAgICAgICBtb3ZlRGlyWCAvPSBtTGVuO1xuICAgICAgICAgIG1vdmVEaXJZIC89IG1MZW47XG4gICAgICAgIH0gZWxzZSBpZiAoZS5pc0Jvc3MpIHtcbiAgICAgICAgICBlLmRhc2hDb29sZG93biAtPSBkdDtcbiAgICAgICAgICBpZiAoZS5kYXNoQ29vbGRvd24gPD0gMCAmJiBkaXN0IDwgMzQwKSB7XG4gICAgICAgICAgICBlLmRhc2hUaW1lciA9IDAuNTU7XG4gICAgICAgICAgICBlLmRhc2hDb29sZG93biA9IDUuMjtcbiAgICAgICAgICAgIHRoaXMudHJpZ2dlclB1bHNlV2F2ZShlLngsIGUueSwgNzgsIDB4ZmY1YTFmKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKGUuZGFzaFRpbWVyID4gMCkge1xuICAgICAgICAgICAgZS5kYXNoVGltZXIgLT0gZHQ7XG4gICAgICAgICAgICBzcGVlZE11bHQgPSAyLjA1O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvY2FsaXplZCAzeDMgY2VsbCBuZWlnaGJvciBzZXBhcmF0aW9uIHZpYSBzcGF0aWFsIGhhc2ggZ3JpZFxuICAgICAgICBsZXQgc2VwWCA9IDA7XG4gICAgICAgIGxldCBzZXBZID0gMDtcbiAgICAgICAgY29uc3QgZWN4ID0gZ3JpZC5jZWxsQ29vcmQoZS54KTtcbiAgICAgICAgY29uc3QgZWN5ID0gZ3JpZC5jZWxsQ29vcmQoZS55KTtcbiAgICAgICAgY29uc3QgbWluQ3ggPSBNYXRoLm1heCgwLCBlY3ggLSAxKTtcbiAgICAgICAgY29uc3QgbWF4Q3ggPSBNYXRoLm1pbihjb2xzIC0gMSwgZWN4ICsgMSk7XG4gICAgICAgIGNvbnN0IG1pbkN5ID0gTWF0aC5tYXgoMCwgZWN5IC0gMSk7XG4gICAgICAgIGNvbnN0IG1heEN5ID0gTWF0aC5taW4oY29scyAtIDEsIGVjeSArIDEpO1xuXG4gICAgICAgIGZvciAobGV0IGN5ID0gbWluQ3k7IGN5IDw9IG1heEN5OyBjeSsrKSB7XG4gICAgICAgICAgY29uc3Qgcm93T2ZmID0gY3kgKiBjb2xzO1xuICAgICAgICAgIGZvciAobGV0IGN4ID0gbWluQ3g7IGN4IDw9IG1heEN4OyBjeCsrKSB7XG4gICAgICAgICAgICBsZXQgaWR4ID0gY2VsbEhlYWRbcm93T2ZmICsgY3hdO1xuICAgICAgICAgICAgd2hpbGUgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgICAgY29uc3QgbyA9IHRoaXMuZW5lbWllc1tpZHhdO1xuICAgICAgICAgICAgICBpZHggPSBuZXh0W2lkeF07XG4gICAgICAgICAgICAgIGlmIChvID09PSBlIHx8ICFvLmFjdGl2ZSkgY29udGludWU7XG4gICAgICAgICAgICAgIGNvbnN0IHNkeCA9IGUueCAtIG8ueDtcbiAgICAgICAgICAgICAgY29uc3Qgc2R5ID0gZS55IC0gby55O1xuICAgICAgICAgICAgICBjb25zdCBtaW5TZXAgPSBlLnJhZGl1cyArIG8ucmFkaXVzO1xuICAgICAgICAgICAgICBjb25zdCBzZDIgPSBzZHggKiBzZHggKyBzZHkgKiBzZHk7XG4gICAgICAgICAgICAgIGlmIChzZDIgPCBtaW5TZXAgKiBtaW5TZXAgJiYgc2QyID4gMC4wMSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHNkID0gTWF0aC5zcXJ0KHNkMik7XG4gICAgICAgICAgICAgICAgY29uc3QgcHVzaCA9ICgobWluU2VwIC0gc2QpIC8gbWluU2VwKSAqIDk1O1xuICAgICAgICAgICAgICAgIHNlcFggKz0gKHNkeCAvIHNkKSAqIHB1c2g7XG4gICAgICAgICAgICAgICAgc2VwWSArPSAoc2R5IC8gc2QpICogcHVzaDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGUudnggPSBtb3ZlRGlyWCAqIGUuc3BlZWQgKiBzcGVlZE11bHQgKyBzZXBYICogMC42NTtcbiAgICAgICAgZS52eSA9IG1vdmVEaXJZICogZS5zcGVlZCAqIHNwZWVkTXVsdCArIHNlcFkgKiAwLjY1O1xuICAgICAgICBlLnNwcml0ZS5zZXRGbGlwWChueCA8IDApO1xuICAgICAgfVxuXG4gICAgICAvLyBTbW9vdGggcGVyLWZyYW1lIG1vdmVtZW50IGludGVncmF0aW9uIHVzaW5nIGNhY2hlZCBzdGVlcmluZyB2ZWxvY2l0eSArIGtub2NrYmFja1xuICAgICAgY29uc3Qga25vY2tEZWNheSA9IE1hdGgucG93KDAuMDMsIGR0KTtcbiAgICAgIGUua25vY2tWeCAqPSBrbm9ja0RlY2F5O1xuICAgICAgZS5rbm9ja1Z5ICo9IGtub2NrRGVjYXk7XG5cbiAgICAgIGUueCArPSAoZS52eCArIGUua25vY2tWeCkgKiBkdDtcbiAgICAgIGUueSArPSAoZS52eSArIGUua25vY2tWeSkgKiBkdDtcblxuICAgICAgZS54ID0gUGhhc2VyLk1hdGguQ2xhbXAoZS54LCA2MCwgV09STERfU0laRSAtIDYwKTtcbiAgICAgIGUueSA9IFBoYXNlci5NYXRoLkNsYW1wKGUueSwgNjAsIFdPUkxEX1NJWkUgLSA2MCk7XG5cbiAgICAgIC8vIFRlcnJhaW4gY29uc3RyYWludHM6IGZseWluZyBiYXRzIGlnbm9yZSB3YXRlcjsgZ3JvdW5kIGVuZW1pZXMgc3RheSBvdXQgb2Ygd2F0ZXI7IGFxdWF0aWMgZW5lbWllcyBzdGF5IGluIHdhdGVyXG4gICAgICBpZiAoIWUuaXNGbHlpbmcpIHtcbiAgICAgICAgdGhpcy50ZW1wUG9zLnggPSBlLng7XG4gICAgICAgIHRoaXMudGVtcFBvcy55ID0gZS55O1xuICAgICAgICB0aGlzLnRlcnJhaW4ucmVzb2x2ZVRlcnJhaW5Db2xsaXNpb24odGhpcy50ZW1wUG9zLCBlLnJhZGl1cyAqIDAuNzgsIGUuaXNBcXVhdGljKTtcbiAgICAgICAgaWYgKGUuaXNBcXVhdGljKSB7XG4gICAgICAgICAgY29uc3QgcHVzaGVkU3EgPVxuICAgICAgICAgICAgKHRoaXMudGVtcFBvcy54IC0gZS54KSAqICh0aGlzLnRlbXBQb3MueCAtIGUueCkgK1xuICAgICAgICAgICAgKHRoaXMudGVtcFBvcy55IC0gZS55KSAqICh0aGlzLnRlbXBQb3MueSAtIGUueSk7XG4gICAgICAgICAgaWYgKHB1c2hlZFNxID4gNCkge1xuICAgICAgICAgICAgZS5zdHJhZmVEaXIgKj0gLTE7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGUueCA9IHRoaXMudGVtcFBvcy54O1xuICAgICAgICBlLnkgPSB0aGlzLnRlbXBQb3MueTtcbiAgICAgIH1cblxuICAgICAgZS5zcHJpdGUuc2V0UG9zaXRpb24oZS54LCBlLnkpO1xuICAgICAgY29uc3QgZGVwdGhZID0gTWF0aC5yb3VuZChlLnkpO1xuICAgICAgaWYgKGRlcHRoWSAhPT0gZS5sYXN0RGVwdGgpIHtcbiAgICAgICAgZS5sYXN0RGVwdGggPSBkZXB0aFk7XG4gICAgICAgIGUuc3ByaXRlLnNldERlcHRoKGRlcHRoWSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmF1cmEpIHtcbiAgICAgICAgZS5hdXJhLnNldFBvc2l0aW9uKGUueCwgZS55IC0gMTQpO1xuICAgICAgICBlLmF1cmEuc2V0RGVwdGgoZGVwdGhZIC0gMik7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuc2ltRnJhbWUgKiAwLjEyKSAqIDAuMDg7XG4gICAgICAgIGUuYXVyYS5zZXRTY2FsZShwdWxzZSk7XG4gICAgICB9XG4gICAgICBpZiAoZS5ib3NzQ3Jvd24pIHtcbiAgICAgICAgZS5ib3NzQ3Jvd24uc2V0UG9zaXRpb24oZS54LCBlLnkgLSA4OCk7XG4gICAgICB9XG4gICAgICBpZiAoIWUuaXNCb3NzICYmIGUuaHBCZy52aXNpYmxlKSB7XG4gICAgICAgIGUuaHBCZy5zZXRQb3NpdGlvbihlLngsIGUueSAtIDM4KTtcbiAgICAgICAgZS5ocEZpbGwuc2V0UG9zaXRpb24oZS54IC0gMTQsIGUueSAtIDM4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMb2NhbGl6ZWQgcGxheWVyLW1vbnN0ZXIgY29udGFjdCBkZXRlY3Rpb24gKG9ubHkgY2hlY2tzIG5lYXJieSBncmlkIGNlbGxzIGFyb3VuZCBwbGF5ZXIpXG4gICAgaWYgKHRoaXMucGxheWVySW52dWxuIDw9IDApIHtcbiAgICAgIGNvbnN0IHBjeCA9IGdyaWQuY2VsbENvb3JkKHRoaXMucGxheWVyWCk7XG4gICAgICBjb25zdCBwY3kgPSBncmlkLmNlbGxDb29yZCh0aGlzLnBsYXllclkpO1xuICAgICAgY29uc3QgbWluQ3ggPSBNYXRoLm1heCgwLCBwY3ggLSAxKTtcbiAgICAgIGNvbnN0IG1heEN4ID0gTWF0aC5taW4oY29scyAtIDEsIHBjeCArIDEpO1xuICAgICAgY29uc3QgbWluQ3kgPSBNYXRoLm1heCgwLCBwY3kgLSAxKTtcbiAgICAgIGNvbnN0IG1heEN5ID0gTWF0aC5taW4oY29scyAtIDEsIHBjeSArIDEpO1xuXG4gICAgICBsZXQgaGl0ID0gZmFsc2U7XG4gICAgICBmb3IgKGxldCBjeSA9IG1pbkN5OyBjeSA8PSBtYXhDeSAmJiAhaGl0OyBjeSsrKSB7XG4gICAgICAgIGNvbnN0IHJvd09mZiA9IGN5ICogY29scztcbiAgICAgICAgZm9yIChsZXQgY3ggPSBtaW5DeDsgY3ggPD0gbWF4Q3ggJiYgIWhpdDsgY3grKykge1xuICAgICAgICAgIGxldCBpZHggPSBjZWxsSGVhZFtyb3dPZmYgKyBjeF07XG4gICAgICAgICAgd2hpbGUgKGlkeCAhPT0gLTEpIHtcbiAgICAgICAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaWR4XTtcbiAgICAgICAgICAgIGlkeCA9IG5leHRbaWR4XTtcbiAgICAgICAgICAgIGlmICghZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3QgZHggPSB0aGlzLnBsYXllclggLSBlLng7XG4gICAgICAgICAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIGUueTtcbiAgICAgICAgICAgIGNvbnN0IGhpdFIgPSBlLnJhZGl1cyArIDE2O1xuICAgICAgICAgICAgaWYgKGR4ICogZHggKyBkeSAqIGR5IDwgaGl0UiAqIGhpdFIpIHtcbiAgICAgICAgICAgICAgdGhpcy5kYW1hZ2VQbGF5ZXIoZS5kYW1hZ2UpO1xuICAgICAgICAgICAgICBoaXQgPSB0cnVlO1xuICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRhbWFnZVBsYXllcihhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMuaHAgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRzLmhwIC0gYW1vdW50KTtcbiAgICB0aGlzLnBsYXllckludnVsbiA9IDAuNTU7XG4gICAgdGhpcy5wbGF5ZXJIaXRGbGFzaCA9IDAuMTQ7XG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUuc2V0VGludCgweGZmNDQ1NSkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA2KTtcbiAgICB0aGlzLnVpLnRyaWdnZXJEYW1hZ2VGbGFzaCgpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ051bWJlcih0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSAtIDM2LCBgLSR7YW1vdW50fWAsICcjZmY0ZDVhJywgMS4xNSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdodXJ0JywgMTIwKTtcblxuICAgIGlmICh0aGlzLnN0YXRzLmhwIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHVzaEh1ZCh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2sodHJ1ZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnYW1lb3ZlcicsIDApO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5wcmV2SGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmlzTmV3UmVjb3JkID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdm9pZCBzYXZlSGlnaFNjb3JlKHRoaXMuaGlnaFNjb3JlKTtcbiAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGlja3VwKFxuICAgIGtpbmQ6ICdnZW1fYmx1ZScgfCAnZ2VtX2dyZWVuJyB8ICdnZW1fcHVycGxlJyB8ICdjb2luJyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHZhbHVlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBpY2t1cHMubGVuZ3RoID49IE1BWF9BQ1RJVkVfUElDS1VQUykge1xuICAgICAgY29uc3Qgb2xkZXN0ID0gdGhpcy5waWNrdXBzWzBdO1xuICAgICAgY29uc3QgbGFzdCA9IHRoaXMucGlja3Vwcy5sZW5ndGggLSAxO1xuICAgICAgaWYgKGxhc3QgPiAwKSB0aGlzLnBpY2t1cHNbMF0gPSB0aGlzLnBpY2t1cHNbbGFzdF07XG4gICAgICB0aGlzLnBpY2t1cHMucG9wKCk7XG4gICAgICB0aGlzLnJlbGVhc2VQaWNrdXBUb1Bvb2wob2xkZXN0KTtcbiAgICB9XG5cbiAgICBjb25zdCBmcmFtZSA9IGtpbmQgPT09ICdnZW1fYmx1ZScgPyAwIDoga2luZCA9PT0gJ2dlbV9ncmVlbicgPyAxIDoga2luZCA9PT0gJ2dlbV9wdXJwbGUnID8gMiA6IDM7XG4gICAgY29uc3Qgc2NhbGUgPSBraW5kID09PSAnZ2VtX3B1cnBsZScgPyAwLjExIDogMC4wODg7XG4gICAgY29uc3QgZGVwdGggPSBNYXRoLnJvdW5kKHkgLSAyKTtcblxuICAgIGxldCBkcmlmdFRvU2hvcmUgPSBmYWxzZTtcbiAgICBsZXQgc2hvcmVYID0geDtcbiAgICBsZXQgc2hvcmVZID0geTtcbiAgICBpZiAodGhpcy50ZXJyYWluLmlzV2F0ZXJBdCh4LCB5KSkge1xuICAgICAgY29uc3Qgc2hvcmUgPSB0aGlzLnRlcnJhaW4uZmluZE5lYXJlc3RTaG9yZSh4LCB5LCA3KTtcbiAgICAgIGlmIChzaG9yZSkge1xuICAgICAgICBkcmlmdFRvU2hvcmUgPSB0cnVlO1xuICAgICAgICBzaG9yZVggPSBzaG9yZS54O1xuICAgICAgICBzaG9yZVkgPSBzaG9yZS55O1xuICAgICAgfVxuICAgIH1cblxuICAgIGxldCBwayA9IHRoaXMucGlja3VwUG9vbC5wb3AoKTtcbiAgICBpZiAocGspIHtcbiAgICAgIHBrLmtpbmQgPSBraW5kO1xuICAgICAgcGsueCA9IHg7XG4gICAgICBway55ID0geTtcbiAgICAgIHBrLnZhbHVlID0gdmFsdWU7XG4gICAgICBway5tYWduZXRpemVkID0gZmFsc2U7XG4gICAgICBway5kcmlmdFRvU2hvcmUgPSBkcmlmdFRvU2hvcmU7XG4gICAgICBway5zaG9yZVggPSBzaG9yZVg7XG4gICAgICBway5zaG9yZVkgPSBzaG9yZVk7XG4gICAgICBway5ib2JQaGFzZSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIHBrLnNwcml0ZS5zZXRGcmFtZShmcmFtZSk7XG4gICAgICBway5zcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgICAgcGsuc3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpO1xuICAgICAgcGsuc3ByaXRlLnNldERlcHRoKGRlcHRoKTtcbiAgICAgIHBrLnNwcml0ZS5zZXRBY3RpdmUodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKHgsIHksICdwaWNrdXBzX3NoZWV0JywgZnJhbWUpO1xuICAgICAgc3ByaXRlLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuICAgICAgc3ByaXRlLnNldERlcHRoKGRlcHRoKTtcblxuICAgICAgcGsgPSB7XG4gICAgICAgIGtpbmQsXG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZhbHVlLFxuICAgICAgICBtYWduZXRpemVkOiBmYWxzZSxcbiAgICAgICAgZHJpZnRUb1Nob3JlLFxuICAgICAgICBzaG9yZVgsXG4gICAgICAgIHNob3JlWSxcbiAgICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICB0aGlzLnBpY2t1cHMucHVzaChwayk7XG4gIH1cblxuICBwcml2YXRlIHJlbGVhc2VQaWNrdXBUb1Bvb2wocGs6IFBpY2t1cEVudGl0eSk6IHZvaWQge1xuICAgIHBrLnNwcml0ZS5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucGlja3VwUG9vbC5wdXNoKHBrKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGlja3VwcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFuZ2VTcSA9IHRoaXMuc3RhdHMucGlja3VwUmFuZ2UgKiB0aGlzLnN0YXRzLnBpY2t1cFJhbmdlO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGlja3Vwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcGsgPSB0aGlzLnBpY2t1cHNbaV07XG4gICAgICBjb25zdCBkeCA9IHRoaXMucGxheWVyWCAtIHBrLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucGxheWVyWSAtIDEwIC0gcGsueTtcbiAgICAgIGNvbnN0IGQyID0gZHggKiBkeCArIGR5ICogZHk7XG5cbiAgICAgIGlmIChkMiA8PSByYW5nZVNxKSB7XG4gICAgICAgIHBrLm1hZ25ldGl6ZWQgPSB0cnVlO1xuICAgICAgICBway5kcmlmdFRvU2hvcmUgPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBrLm1hZ25ldGl6ZWQpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguc3FydChkMikgfHwgMTtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSA0NjA7XG4gICAgICAgIHBrLnggKz0gKGR4IC8gZCkgKiBzcGVlZCAqIGR0O1xuICAgICAgICBway55ICs9IChkeSAvIGQpICogc3BlZWQgKiBkdDtcbiAgICAgICAgcGsuc3ByaXRlLnNldERlcHRoKE1hdGgucm91bmQocGsueSAtIDIpKTtcbiAgICAgIH0gZWxzZSBpZiAocGsuZHJpZnRUb1Nob3JlKSB7XG4gICAgICAgIGNvbnN0IHNkeCA9IHBrLnNob3JlWCAtIHBrLng7XG4gICAgICAgIGNvbnN0IHNkeSA9IHBrLnNob3JlWSAtIHBrLnk7XG4gICAgICAgIGNvbnN0IHNkMiA9IHNkeCAqIHNkeCArIHNkeSAqIHNkeTtcbiAgICAgICAgaWYgKHNkMiA8PSAxNCAqIDE0IHx8ICF0aGlzLnRlcnJhaW4uaXNXYXRlckF0KHBrLngsIHBrLnkpKSB7XG4gICAgICAgICAgcGsuZHJpZnRUb1Nob3JlID0gZmFsc2U7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3Qgc2QgPSBNYXRoLnNxcnQoc2QyKSB8fCAxO1xuICAgICAgICAgIGNvbnN0IGRyaWZ0U3BlZWQgPSA3MjtcbiAgICAgICAgICBway54ICs9IChzZHggLyBzZCkgKiBkcmlmdFNwZWVkICogZHQ7XG4gICAgICAgICAgcGsueSArPSAoc2R5IC8gc2QpICogZHJpZnRTcGVlZCAqIGR0O1xuICAgICAgICAgIHBrLnNwcml0ZS5zZXREZXB0aChNYXRoLnJvdW5kKHBrLnkgLSAyKSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGQyIDw9IDI0ICogMjQpIHtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMucGlja3Vwcy5sZW5ndGggLSAxO1xuICAgICAgICBpZiAoaSAhPT0gbGFzdCkgdGhpcy5waWNrdXBzW2ldID0gdGhpcy5waWNrdXBzW2xhc3RdO1xuICAgICAgICB0aGlzLnBpY2t1cHMucG9wKCk7XG4gICAgICAgIHRoaXMucmVsZWFzZVBpY2t1cFRvUG9vbChwayk7XG5cbiAgICAgICAgaWYgKHBrLmtpbmQgPT09ICdjb2luJykge1xuICAgICAgICAgIGNvbnN0IGdhaW5lZCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQocGsudmFsdWUgKiB0aGlzLnN0YXRzLmdyZWVkTXVsdCkpO1xuICAgICAgICAgIHRoaXMuZ29sZCArPSBnYWluZWQ7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSBnYWluZWQgKiAxMDtcbiAgICAgICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgICAgICB0aGlzLmlzTmV3UmVjb3JkID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb2luJywgNTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZ2FpblhwKHBrLnZhbHVlKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dlbScsIDQ1KTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgLy8gT25seSBib2IgcGlja3VwcyByZWFzb25hYmx5IGNsb3NlIHRvIHRoZSBwbGF5ZXIvY2FtZXJhXG4gICAgICBpZiAoZDIgPCA5MDAgKiA5MDApIHtcbiAgICAgICAgcGsuYm9iUGhhc2UgKz0gZHQgKiA0LjU7XG4gICAgICAgIHBrLnNwcml0ZS5zZXRQb3NpdGlvbihway54LCBway55ICsgTWF0aC5zaW4ocGsuYm9iUGhhc2UpICogMi41KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdhaW5YcChhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMueHAgKz0gYW1vdW50O1xuICAgIGlmICh0aGlzLnhwID49IHRoaXMueHBUb05leHQpIHtcbiAgICAgIHRoaXMueHAgLT0gdGhpcy54cFRvTmV4dDtcbiAgICAgIHRoaXMubGV2ZWwgKz0gMTtcbiAgICAgIHRoaXMueHBUb05leHQgPSBNYXRoLnJvdW5kKDEwICsgdGhpcy5sZXZlbCAqIDcgKyBNYXRoLnBvdyh0aGlzLmxldmVsLCAxLjM1KSAqIDIuNSk7XG4gICAgICB0aGlzLnRyaWdnZXJMZXZlbFVwKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTGV2ZWxVcCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ2xldmVsdXAnO1xuICAgIHRoaXMuYXVkaW8uc2V0QmdtRHVjayh0cnVlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xldmVsdXAnLCAxMDApO1xuICAgIHRoaXMudHJpZ2dlclB1bHNlV2F2ZSh0aGlzLnBsYXllclgsIHRoaXMucGxheWVyWSwgMTUwLCAweDU4ZTI2Nyk7XG5cbiAgICBjb25zdCBlbGlnaWJsZTogVXBncmFkZU9wdGlvbltdID0gVVBHUkFERV9QT09MLmZpbHRlcihcbiAgICAgICh1KSA9PiAodGhpcy51cGdyYWRlTGV2ZWxzLmdldCh1LmlkKSA/PyAwKSA8IHUubWF4TGV2ZWwsXG4gICAgKTtcbiAgICBjb25zdCBzaHVmZmxlZCA9IFsuLi5lbGlnaWJsZV0uc29ydCgoKSA9PiBNYXRoLnJhbmRvbSgpIC0gMC41KTtcbiAgICBjb25zdCBwaWNrZWQ6IFVwZ3JhZGVDaG9pY2VJdGVtW10gPSBzaHVmZmxlZC5zbGljZSgwLCAzKS5tYXAoKG9wdGlvbikgPT4gKHtcbiAgICAgIG9wdGlvbixcbiAgICAgIGN1cnJlbnRMZXZlbDogdGhpcy51cGdyYWRlTGV2ZWxzLmdldChvcHRpb24uaWQpID8/IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy51aS5zaG93TGV2ZWxVcENob2ljZXMocGlja2VkKTtcbiAgICB0aGlzLnB1c2hIdWQodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdOdW1iZXIoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgc2NhbGUgPSAxLFxuICApOiB2b2lkIHtcbiAgICBsZXQgZnQ6IEZsb2F0aW5nVGV4dCB8IHVuZGVmaW5lZCA9IHRoaXMuZmxvYXRpbmdUZXh0UG9vbC5wb3AoKTtcbiAgICBpZiAoIWZ0KSB7XG4gICAgICBpZiAodGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCA+PSBNQVhfRkxPQVRJTkdfVEVYVFMpIHtcbiAgICAgICAgZnQgPSB0aGlzLmZsb2F0aW5nVGV4dHNbMF07XG4gICAgICAgIGNvbnN0IGxhc3QgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTtcbiAgICAgICAgaWYgKGxhc3QgPiAwKSB0aGlzLmZsb2F0aW5nVGV4dHNbMF0gPSB0aGlzLmZsb2F0aW5nVGV4dHNbbGFzdF07XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wb3AoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIFwiTm90byBTYW5zIFNDXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcixcbiAgICAgICAgICBzdHJva2U6ICcjMDAwMDAwJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pO1xuICAgICAgICB0ZXh0LnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICAgIHRleHQuc2V0RGVwdGgoMTAwMDIpO1xuICAgICAgICBmdCA9IHtcbiAgICAgICAgICB0ZXh0LFxuICAgICAgICAgIHZ5OiAtMzgsXG4gICAgICAgICAgbGlmZTogMC42LFxuICAgICAgICAgIG1heExpZmU6IDAuNixcbiAgICAgICAgICBsYXN0TGFiZWw6IGxhYmVsLFxuICAgICAgICAgIGxhc3RDb2xvcjogY29sb3IsXG4gICAgICAgICAgbGFzdFNjYWxlOiBzY2FsZSxcbiAgICAgICAgfTtcbiAgICAgICAgdGV4dC5zZXRTY2FsZShzY2FsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZnQudnkgPSBzY2FsZSA+IDEuMDUgPyAtNDQgOiAtMzY7XG4gICAgZnQubGlmZSA9IHNjYWxlID4gMS4wNSA/IDAuNzIgOiAwLjU7XG4gICAgZnQubWF4TGlmZSA9IGZ0LmxpZmU7XG4gICAgaWYgKGZ0Lmxhc3RMYWJlbCAhPT0gbGFiZWwpIHtcbiAgICAgIGZ0Lmxhc3RMYWJlbCA9IGxhYmVsO1xuICAgICAgZnQudGV4dC5zZXRUZXh0KGxhYmVsKTtcbiAgICB9XG4gICAgaWYgKGZ0Lmxhc3RDb2xvciAhPT0gY29sb3IpIHtcbiAgICAgIGZ0Lmxhc3RDb2xvciA9IGNvbG9yO1xuICAgICAgZnQudGV4dC5zZXRDb2xvcihjb2xvcik7XG4gICAgfVxuICAgIGlmIChmdC5sYXN0U2NhbGUgIT09IHNjYWxlKSB7XG4gICAgICBmdC5sYXN0U2NhbGUgPSBzY2FsZTtcbiAgICAgIGZ0LnRleHQuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cbiAgICBmdC50ZXh0LnNldFBvc2l0aW9uKHgsIHkpO1xuICAgIGZ0LnRleHQuc2V0QWxwaGEoMSk7XG4gICAgZnQudGV4dC5zZXRBY3RpdmUodHJ1ZSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wdXNoKGZ0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVsZWFzZUZsb2F0aW5nVGV4dFRvUG9vbChmdDogRmxvYXRpbmdUZXh0KTogdm9pZCB7XG4gICAgZnQudGV4dC5zZXRBY3RpdmUoZmFsc2UpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZmxvYXRpbmdUZXh0UG9vbC5wdXNoKGZ0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmxvYXRpbmdUZXh0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZnQgPSB0aGlzLmZsb2F0aW5nVGV4dHNbaV07XG4gICAgICBmdC5saWZlIC09IGR0O1xuICAgICAgaWYgKGZ0LmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnJlbGVhc2VGbG9hdGluZ1RleHRUb1Bvb2woZnQpO1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5mbG9hdGluZ1RleHRzLmxlbmd0aCAtIDE7XG4gICAgICAgIGlmIChpICE9PSBsYXN0KSB0aGlzLmZsb2F0aW5nVGV4dHNbaV0gPSB0aGlzLmZsb2F0aW5nVGV4dHNbbGFzdF07XG4gICAgICAgIHRoaXMuZmxvYXRpbmdUZXh0cy5wb3AoKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBmdC50ZXh0LnkgKz0gZnQudnkgKiBkdDtcbiAgICAgIGZ0LnRleHQuc2V0QWxwaGEoTWF0aC5taW4oMSwgKGZ0LmxpZmUgLyBmdC5tYXhMaWZlKSAqIDEuNCkpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnB1bHNlUmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHByID0gdGhpcy5wdWxzZVJpbmdzW2ldO1xuICAgICAgcHIubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwci5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5yZWxlYXNlUHVsc2VSaW5nVG9Qb29sKHByKTtcbiAgICAgICAgY29uc3QgbGFzdCA9IHRoaXMucHVsc2VSaW5ncy5sZW5ndGggLSAxO1xuICAgICAgICBpZiAoaSAhPT0gbGFzdCkgdGhpcy5wdWxzZVJpbmdzW2ldID0gdGhpcy5wdWxzZVJpbmdzW2xhc3RdO1xuICAgICAgICB0aGlzLnB1bHNlUmluZ3MucG9wKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgdCA9IDEgLSBwci5saWZlIC8gcHIubWF4TGlmZTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDE0ICsgKHByLm1heFJhZGl1cyAtIDE0KSAqIHQ7XG4gICAgICBwci5jaXJjbGUuc2V0UmFkaXVzKHJhZGl1cyk7XG4gICAgICBwci5jaXJjbGUuc2V0QWxwaGEoKDEgLSB0KSAqIDAuNzUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0pveXN0aWNrT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuam95QWN0aXZlIHx8IHRoaXMuc2NyZWVuU3RhdGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuam95RHJhd24pIHtcbiAgICAgICAgdGhpcy5qb3lHZnguY2xlYXIoKTtcbiAgICAgICAgdGhpcy5qb3lEcmF3biA9IGZhbHNlO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuam95R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5qb3lEcmF3biA9IHRydWU7XG5cbiAgICBjb25zdCBtYXhSID0gNDg7XG4gICAgY29uc3QgZHggPSB0aGlzLmpveUN1cnJYIC0gdGhpcy5qb3lPcmlnaW5YO1xuICAgIGNvbnN0IGR5ID0gdGhpcy5qb3lDdXJyWSAtIHRoaXMuam95T3JpZ2luWTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1pbihtYXhSLCBkaXN0KTtcbiAgICBjb25zdCBrbm9iWCA9IGRpc3QgPiAwLjAxID8gdGhpcy5qb3lPcmlnaW5YICsgKGR4IC8gZGlzdCkgKiBjbGFtcGVkIDogdGhpcy5qb3lPcmlnaW5YO1xuICAgIGNvbnN0IGtub2JZID0gZGlzdCA+IDAuMDEgPyB0aGlzLmpveU9yaWdpblkgKyAoZHkgLyBkaXN0KSAqIGNsYW1wZWQgOiB0aGlzLmpveU9yaWdpblk7XG5cbiAgICB0aGlzLmpveUdmeC5saW5lU3R5bGUoMywgMHhmZmQyNGMsIDAuNzUpO1xuICAgIHRoaXMuam95R2Z4LmZpbGxTdHlsZSgweDE0MTAxZCwgMC4zNSk7XG4gICAgdGhpcy5qb3lHZnguZmlsbENpcmNsZSh0aGlzLmpveU9yaWdpblgsIHRoaXMuam95T3JpZ2luWSwgbWF4Uik7XG4gICAgdGhpcy5qb3lHZnguc3Ryb2tlQ2lyY2xlKHRoaXMuam95T3JpZ2luWCwgdGhpcy5qb3lPcmlnaW5ZLCBtYXhSKTtcblxuICAgIHRoaXMuam95R2Z4LmxpbmVTdHlsZSgyLCAweDRkZWVlYSwgMC45KTtcbiAgICB0aGlzLmpveUdmeC5maWxsU3R5bGUoMHhmZmQyNGMsIDAuODUpO1xuICAgIHRoaXMuam95R2Z4LmZpbGxDaXJjbGUoa25vYlgsIGtub2JZLCAxOCk7XG4gICAgdGhpcy5qb3lHZnguc3Ryb2tlQ2lyY2xlKGtub2JYLCBrbm9iWSwgMTgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVCb3NzKCk6IHsgbmFtZTogc3RyaW5nOyBocDogbnVtYmVyOyBtYXhIcDogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZW5lbWllcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpXTtcbiAgICAgIGlmIChlLmFjdGl2ZSAmJiBlLmlzQm9zcyAmJiBlLmhwID4gMCkge1xuICAgICAgICByZXR1cm4geyBuYW1lOiB0aGlzLmdldEJvc3NOYW1lKGUuYm9zc1RpZXIpLCBocDogZS5ocCwgbWF4SHA6IGUubWF4SHAgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGdldFRlcnJhaW5MYWJlbCh0OiBUZXJyYWluVHlwZSk6ICdsYW5kJyB8ICdyb2FkJyB8ICd3YXRlcicgfCAnYnJpZGdlJyB7XG4gICAgc3dpdGNoICh0KSB7XG4gICAgICBjYXNlIFRlcnJhaW5UeXBlLlJPQUQ6XG4gICAgICAgIHJldHVybiAncm9hZCc7XG4gICAgICBjYXNlIFRlcnJhaW5UeXBlLldBVEVSOlxuICAgICAgICByZXR1cm4gJ3dhdGVyJztcbiAgICAgIGNhc2UgVGVycmFpblR5cGUuQlJJREdFOlxuICAgICAgICByZXR1cm4gJ2JyaWRnZSc7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gJ2xhbmQnO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIGhwOiB0aGlzLnN0YXRzID8gdGhpcy5zdGF0cy5ocCA6IDEwMCxcbiAgICAgIG1heEhwOiB0aGlzLnN0YXRzID8gdGhpcy5zdGF0cy5tYXhIcCA6IDEwMCxcbiAgICAgIHhwOiB0aGlzLnhwLFxuICAgICAgeHBUb05leHQ6IHRoaXMueHBUb05leHQsXG4gICAgICBsZXZlbDogdGhpcy5sZXZlbCxcbiAgICAgIHdhdmU6IHRoaXMud2F2ZSxcbiAgICAgIHdhdmVUaW1lTGVmdDogTWF0aC5tYXgoMCwgdGhpcy53YXZlVGltZXIpLFxuICAgICAga2lsbHM6IHRoaXMua2lsbHMsXG4gICAgICBnb2xkOiB0aGlzLmdvbGQsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBpc05ld1JlY29yZDogdGhpcy5pc05ld1JlY29yZCxcbiAgICAgIG9uUm9hZDogdGhpcy50ZXJyYWluLmlzUm9hZE9yQnJpZGdlQXQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpLFxuICAgICAgYm9zczogdGhpcy5nZXRBY3RpdmVCb3NzKCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREZWJ1Z1N0YXRlKCkge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgbGV0IHdhdGVyU3Bpcml0c0NvdW50ID0gMDtcbiAgICBsZXQgY2FzdGVyc0NvdW50ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZW5lbWllcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZSA9IHRoaXMuZW5lbWllc1tpXTtcbiAgICAgIGlmICghZS5hY3RpdmUpIGNvbnRpbnVlO1xuICAgICAgaWYgKGUua2luZCA9PT0gJ3dhdGVyX3NwaXJpdCcpIHdhdGVyU3Bpcml0c0NvdW50Kys7XG4gICAgICBlbHNlIGlmIChlLmtpbmQgPT09ICdjYXN0ZXInKSBjYXN0ZXJzQ291bnQrKztcbiAgICB9XG4gICAgY29uc3QgdCA9IHRoaXMudGVycmFpbi5nZXRUZXJyYWluQXQodGhpcy5wbGF5ZXJYLCB0aGlzLnBsYXllclkpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHNuYXAuc2NyZWVuLFxuICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHNuYXAuaGlnaFNjb3JlLFxuICAgICAgd2F2ZTogc25hcC53YXZlLFxuICAgICAgbGV2ZWw6IHNuYXAubGV2ZWwsXG4gICAgICBraWxsczogc25hcC5raWxscyxcbiAgICAgIGdvbGQ6IHNuYXAuZ29sZCxcbiAgICAgIGxpdmVzOiBzbmFwLmhwID4gMCA/IDEgOiAwLFxuICAgICAgaHA6IE1hdGguY2VpbChzbmFwLmhwKSxcbiAgICAgIG1heEhwOiBNYXRoLmNlaWwoc25hcC5tYXhIcCksXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllclgpLCB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyWSkgfSxcbiAgICAgIHRlcnJhaW46IHRoaXMuZ2V0VGVycmFpbkxhYmVsKHQpLFxuICAgICAgb25Sb2FkQm9vc3Q6IHNuYXAub25Sb2FkLFxuICAgICAgZW5lbWllc0NvdW50OiB0aGlzLmVuZW1pZXMubGVuZ3RoLFxuICAgICAgd2F0ZXJTcGlyaXRzQ291bnQsXG4gICAgICBjYXN0ZXJzQ291bnQsXG4gICAgICBlbmVteVByb2plY3RpbGVzQ291bnQ6IHRoaXMuZW5lbXlQcm9qZWN0aWxlcy5sZW5ndGgsXG4gICAgICBib3NzQWN0aXZlOiBzbmFwLmJvc3MgIT09IG51bGwsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcHVzaEh1ZChmb3JjZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy51aSkgcmV0dXJuO1xuICAgIGlmIChmb3JjZSB8fCB0aGlzLmxhc3RIdWRQdXNoID09PSAwKSB7XG4gICAgICB0aGlzLnVpLnJlbmRlclNuYXBzaG90KHRoaXMuZ2V0U25hcHNob3QoKSk7XG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnd2lsZGVybmVzc19waXhlbF9ydXNoX2hpZ2hfc2NvcmUnO1xuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiByZWFkTG9jYWxTYWZlKGtleTogc3RyaW5nKTogbnVtYmVyIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBOdW1iZXIocmF3KTtcbiAgICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPj0gMCA/IE1hdGguZmxvb3IocGFyc2VkKSA6IDA7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrXG4gIH1cbiAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gIGlmIChtZW0gIT09IHVuZGVmaW5lZCkge1xuICAgIGNvbnN0IHBhcnNlZCA9IE51bWJlcihtZW0pO1xuICAgIHJldHVybiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPj0gMCA/IE1hdGguZmxvb3IocGFyc2VkKSA6IDA7XG4gIH1cbiAgcmV0dXJuIDA7XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTYWZlKGtleTogc3RyaW5nLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHN0ciA9IFN0cmluZyhNYXRoLmZsb29yKE1hdGgubWF4KDAsIHZhbHVlKSkpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCBzdHIpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHN0cik7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2tcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEhpZ2hTY29yZSgpOiBQcm9taXNlPG51bWJlcj4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudW1iZXIgfCBudWxsPigocmVzb2x2ZSkgPT5cbiAgICAgICAgc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApLFxuICAgICAgKTtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApLFxuICAgICAgICB0aW1lb3V0LFxuICAgICAgXSk7XG4gICAgICBpZiAodHlwZW9mIHZhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHZhbCkgJiYgdmFsID49IDApIHtcbiAgICAgICAgcmV0dXJuIE1hdGguZmxvb3IodmFsKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTYWZlKEhJR0hfU0NPUkVfS0VZKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGguZmxvb3IoTWF0aC5tYXgoMCwgc2NvcmUpKTtcbiAgd3JpdGVMb2NhbFNhZmUoSElHSF9TQ09SRV9LRVksIGNsZWFuKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChISUdIX1NDT1JFX0tFWSwgY2xlYW4pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHRyYW5zaWVudCBob3N0IHN0b3JhZ2UgZXJyb3JzXG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZE1vdmUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgYWN0aW9uUHJlc3NlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogR2FtZXBhZE1vdmUge1xuICBjb25zdCByZXM6IEdhbWVwYWRNb3ZlID0geyB4OiAwLCB5OiAwLCBhY3Rpb25QcmVzc2VkOiBmYWxzZSB9O1xuICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuIHJlcztcbiAgdHJ5IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQgfHwgIXBhZC5jb25uZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgY29uc3QgYXkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgaWYgKE1hdGguYWJzKGF4KSA+IDAuMikgcmVzLnggPSBheDtcbiAgICAgIGlmIChNYXRoLmFicyhheSkgPiAwLjIpIHJlcy55ID0gYXk7XG4gICAgICAvLyBELXBhZCBidXR0b25zICgxMjp1cCwgMTM6ZG93biwgMTQ6bGVmdCwgMTU6cmlnaHQpXG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSByZXMueCA9IC0xO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgcmVzLnggPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgcmVzLnkgPSAtMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIHJlcy55ID0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCkge1xuICAgICAgICByZXMuYWN0aW9uUHJlc3NlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBnYW1lcGFkIHBlcm1pc3Npb24gZXJyb3JzXG4gIH1cbiAgcmV0dXJuIHJlcztcbn1cbiIsICJleHBvcnQgY2xhc3MgU3BhdGlhbEdyaWQge1xuICBwdWJsaWMgcmVhZG9ubHkgY2VsbFNpemU6IG51bWJlcjtcbiAgcHVibGljIHJlYWRvbmx5IGludkNlbGxTaXplOiBudW1iZXI7XG4gIHB1YmxpYyByZWFkb25seSBjb2xzOiBudW1iZXI7XG4gIHB1YmxpYyByZWFkb25seSBjZWxsSGVhZDogSW50MzJBcnJheTtcbiAgcHVibGljIG5leHQ6IEludDMyQXJyYXk7XG5cbiAgY29uc3RydWN0b3Iod29ybGRTaXplOiBudW1iZXIsIGNlbGxTaXplOiBudW1iZXIsIG1heEl0ZW1zOiBudW1iZXIpIHtcbiAgICB0aGlzLmNlbGxTaXplID0gY2VsbFNpemU7XG4gICAgdGhpcy5pbnZDZWxsU2l6ZSA9IDEgLyBjZWxsU2l6ZTtcbiAgICB0aGlzLmNvbHMgPSBNYXRoLmNlaWwod29ybGRTaXplIC8gY2VsbFNpemUpO1xuICAgIHRoaXMuY2VsbEhlYWQgPSBuZXcgSW50MzJBcnJheSh0aGlzLmNvbHMgKiB0aGlzLmNvbHMpO1xuICAgIHRoaXMubmV4dCA9IG5ldyBJbnQzMkFycmF5KG1heEl0ZW1zKTtcbiAgICB0aGlzLmNlbGxIZWFkLmZpbGwoLTEpO1xuICAgIHRoaXMubmV4dC5maWxsKC0xKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLmNlbGxIZWFkLmZpbGwoLTEpO1xuICB9XG5cbiAgcHVibGljIGVuc3VyZUNhcGFjaXR5KGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoY291bnQgPiB0aGlzLm5leHQubGVuZ3RoKSB7XG4gICAgICB0aGlzLm5leHQgPSBuZXcgSW50MzJBcnJheShNYXRoLm1heChjb3VudCwgdGhpcy5uZXh0Lmxlbmd0aCAqIDIpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaW5zZXJ0KGluZGV4OiBudW1iZXIsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLmNvbHMgLSAxLCAoeCAqIHRoaXMuaW52Q2VsbFNpemUpIHwgMCkpO1xuICAgIGNvbnN0IGN5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odGhpcy5jb2xzIC0gMSwgKHkgKiB0aGlzLmludkNlbGxTaXplKSB8IDApKTtcbiAgICBjb25zdCBjZWxsID0gY3kgKiB0aGlzLmNvbHMgKyBjeDtcbiAgICB0aGlzLm5leHRbaW5kZXhdID0gdGhpcy5jZWxsSGVhZFtjZWxsXTtcbiAgICB0aGlzLmNlbGxIZWFkW2NlbGxdID0gaW5kZXg7XG4gIH1cblxuICBwdWJsaWMgY2VsbENvb3JkKHY6IG51bWJlcik6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuY29scyAtIDEsICh2ICogdGhpcy5pbnZDZWxsU2l6ZSkgfCAwKSk7XG4gIH1cbn1cbiIsICJleHBvcnQgY29uc3QgV09STERfU0laRSA9IDQ4MDA7XG5leHBvcnQgY29uc3QgV09STERfQ0VOVEVSID0gV09STERfU0laRSAvIDI7XG5leHBvcnQgY29uc3QgVElMRV9TSVpFID0gNjQ7XG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gV09STERfU0laRSAvIFRJTEVfU0laRTsgLy8gNzVcblxuZXhwb3J0IGNvbnN0IGVudW0gVGVycmFpblR5cGUge1xuICBMQU5EID0gMCxcbiAgUk9BRCA9IDEsXG4gIFdBVEVSID0gMixcbiAgQlJJREdFID0gMyxcbn1cblxuZXhwb3J0IHR5cGUgQnJpZGdlT3JpZW50YXRpb24gPSAnbnMnIHwgJ2V3JztcblxuZXhwb3J0IGludGVyZmFjZSBUZXJyYWluUG9pbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFdpbGRlcm5lc3NUZXJyYWluIHtcbiAgcHVibGljIHJlYWRvbmx5IGdyaWQ6IFVpbnQ4QXJyYXk7XG4gIHB1YmxpYyByZWFkb25seSBicmlkZ2VPcmllbnRhdGlvbjogVWludDhBcnJheTsgLy8gMCA9IG5zLCAxID0gZXdcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmdyaWQgPSBuZXcgVWludDhBcnJheShHUklEX0NPTFMgKiBHUklEX0NPTFMpO1xuICAgIHRoaXMuYnJpZGdlT3JpZW50YXRpb24gPSBuZXcgVWludDhBcnJheShHUklEX0NPTFMgKiBHUklEX0NPTFMpO1xuICAgIHRoaXMuZ2VuZXJhdGVEZXRlcm1pbmlzdGljTWFwKCk7XG4gIH1cblxuICBwcml2YXRlIGlkeCh0eDogbnVtYmVyLCB0eTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdHkgKiBHUklEX0NPTFMgKyB0eDtcbiAgfVxuXG4gIHByaXZhdGUgZ2VuZXJhdGVEZXRlcm1pbmlzdGljTWFwKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvYWRNYXNrID0gbmV3IFVpbnQ4QXJyYXkoR1JJRF9DT0xTICogR1JJRF9DT0xTKTtcbiAgICBjb25zdCByb2FkRGlyTWFzayA9IG5ldyBVaW50OEFycmF5KEdSSURfQ09MUyAqIEdSSURfQ09MUyk7IC8vIGJpdCAxID0gTlMsIGJpdCAyID0gRVdcbiAgICBjb25zdCB3YXRlck1hc2sgPSBuZXcgVWludDhBcnJheShHUklEX0NPTFMgKiBHUklEX0NPTFMpO1xuXG4gICAgLy8gMS4gQ2FydmUgd2luZGluZyByaXZlcnMgYW5kIHNjZW5pYyB3aWxkZXJuZXNzIGxha2VzXG4gICAgZm9yIChsZXQgdHkgPSAwOyB0eSA8IEdSSURfQ09MUzsgdHkrKykge1xuICAgICAgZm9yIChsZXQgdHggPSAwOyB0eCA8IEdSSURfQ09MUzsgdHgrKykge1xuICAgICAgICBsZXQgaXNXYXRlciA9IGZhbHNlO1xuXG4gICAgICAgIC8vIE5vcnRoZXJuIEVhc3QtV2VzdCByaXZlciAofjM1MHB4IG5vcnRoIG9mIHNwYXduKVxuICAgICAgICBjb25zdCBub3J0aFJpdmVyWSA9IDMxLjMgKyBNYXRoLnNpbih0eCAqIDAuMTQgLSAwLjUpICogMS43ICsgTWF0aC5jb3ModHggKiAwLjA3KSAqIDAuNztcbiAgICAgICAgY29uc3Qgbm9ydGhIYWxmVyA9IDEuNTUgKyBNYXRoLnNpbih0eCAqIDAuMjIpICogMC4yNTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHR5IC0gbm9ydGhSaXZlclkpIDw9IG5vcnRoSGFsZlcpIHtcbiAgICAgICAgICBpc1dhdGVyID0gdHJ1ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNvdXRoZXJuIEVhc3QtV2VzdCByaXZlclxuICAgICAgICBjb25zdCBzb3V0aFJpdmVyWSA9IDUwLjIgKyBNYXRoLmNvcyh0eCAqIDAuMTIgKyAwLjQpICogMi4xO1xuICAgICAgICBjb25zdCBzb3V0aEhhbGZXID0gMS41NSArIE1hdGguY29zKHR4ICogMC4xOSkgKiAwLjI1O1xuICAgICAgICBpZiAoTWF0aC5hYnModHkgLSBzb3V0aFJpdmVyWSkgPD0gc291dGhIYWxmVykge1xuICAgICAgICAgIGlzV2F0ZXIgPSB0cnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRWFzdGVybiBOb3J0aC1Tb3V0aCByaXZlclxuICAgICAgICBjb25zdCBlYXN0Uml2ZXJYID0gNDYuNSArIE1hdGguc2luKHR5ICogMC4xMykgKiAxLjk7XG4gICAgICAgIGNvbnN0IGVhc3RIYWxmVyA9IDEuNTUgKyBNYXRoLnNpbih0eSAqIDAuMjEpICogMC4yNTtcbiAgICAgICAgaWYgKE1hdGguYWJzKHR4IC0gZWFzdFJpdmVyWCkgPD0gZWFzdEhhbGZXKSB7XG4gICAgICAgICAgaXNXYXRlciA9IHRydWU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXZXN0ZXJuIE1hcnNoIExha2UgKHN5bW1ldHJpYyBhY3Jvc3MgdHk9MzYuLjM3IEUtVyByb2FkIHNvIGJyaWRnZSBzcGFucyBjbGVhbmx5KVxuICAgICAgICBjb25zdCBkeFcgPSAodHggLSAyMy4wKSAvIDQuNDtcbiAgICAgICAgY29uc3QgZHlXID0gKHR5IC0gMzYuNSkgLyAzLjg7XG4gICAgICAgIGNvbnN0IGFuZ2xlVyA9IE1hdGguYXRhbjIoZHlXLCBkeFcpO1xuICAgICAgICBpZiAoZHhXICogZHhXICsgZHlXICogZHlXIDw9IDEuMCArIDAuMTQgKiBNYXRoLmNvcyhhbmdsZVcgKiAyKSkge1xuICAgICAgICAgIGlzV2F0ZXIgPSB0cnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTm9ydGh3ZXN0IFBvbmRcbiAgICAgICAgY29uc3QgZHhOVyA9ICh0eCAtIDE1LjUpIC8gMy42O1xuICAgICAgICBjb25zdCBkeU5XID0gKHR5IC0gMTYuNSkgLyAzLjI7XG4gICAgICAgIGlmIChkeE5XICogZHhOVyArIGR5TlcgKiBkeU5XIDw9IDEuMCkge1xuICAgICAgICAgIGlzV2F0ZXIgPSB0cnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU291dGhlYXN0IE1hcnNoIFBvbmRcbiAgICAgICAgY29uc3QgZHhTRSA9ICh0eCAtIDYwLjUpIC8gMy44O1xuICAgICAgICBjb25zdCBkeVNFID0gKHR5IC0gNjAuNSkgLyAzLjU7XG4gICAgICAgIGlmIChkeFNFICogZHhTRSArIGR5U0UgKiBkeVNFIDw9IDEuMCkge1xuICAgICAgICAgIGlzV2F0ZXIgPSB0cnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGlzV2F0ZXIpIHtcbiAgICAgICAgICB3YXRlck1hc2tbdGhpcy5pZHgodHgsIHR5KV0gPSAxO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gS2VlcCBwbGF5ZXIgc3Bhd24gY2xlYXJpbmcgKDM3LCAzNykgc2FmZWx5IG9uIGRyeSBsYW5kL3JvYWRcbiAgICBmb3IgKGxldCB0eSA9IDM0OyB0eSA8PSA0MDsgdHkrKykge1xuICAgICAgZm9yIChsZXQgdHggPSAzNDsgdHggPD0gNDA7IHR4KyspIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QodHggLSAzNywgdHkgLSAzNyk7XG4gICAgICAgIGlmIChkIDw9IDMuMSkge1xuICAgICAgICAgIHdhdGVyTWFza1t0aGlzLmlkeCh0eCwgdHkpXSA9IDA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDYXJ2ZSBpbnRlcmNvbm5lY3RlZCB3aWxkZXJuZXNzIHJvYWRzICgyIHRpbGVzIHdpZGUgZm9yIHNtb290aCBob3JkZSAmIHBsYXllciBtb3ZlbWVudClcbiAgICBjb25zdCBtYXJrUm9hZCA9ICh0eDogbnVtYmVyLCB0eTogbnVtYmVyLCBkaXJCaXQ6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHR4IDwgMSB8fCB0eCA+PSBHUklEX0NPTFMgLSAxIHx8IHR5IDwgMSB8fCB0eSA+PSBHUklEX0NPTFMgLSAxKSByZXR1cm47XG4gICAgICBjb25zdCBpID0gdGhpcy5pZHgodHgsIHR5KTtcbiAgICAgIHJvYWRNYXNrW2ldID0gMTtcbiAgICAgIHJvYWREaXJNYXNrW2ldIHw9IGRpckJpdDtcbiAgICB9O1xuXG4gICAgLy8gTWFpbiBOb3J0aC1Tb3V0aCByb2FkIHBhc3NpbmcgcmlnaHQgdGhyb3VnaCBwbGF5ZXIgc3Bhd24gKHR4ID0gMzYuLjM3KVxuICAgIGZvciAobGV0IHR5ID0gMzsgdHkgPCBHUklEX0NPTFMgLSAzOyB0eSsrKSB7XG4gICAgICBtYXJrUm9hZCgzNiwgdHksIDEpO1xuICAgICAgbWFya1JvYWQoMzcsIHR5LCAxKTtcbiAgICB9XG5cbiAgICAvLyBNYWluIEVhc3QtV2VzdCByb2FkIHBhc3NpbmcgcmlnaHQgdGhyb3VnaCBwbGF5ZXIgc3Bhd24gKHR5ID0gMzYuLjM3KVxuICAgIGZvciAobGV0IHR4ID0gMzsgdHggPCBHUklEX0NPTFMgLSAzOyB0eCsrKSB7XG4gICAgICBtYXJrUm9hZCh0eCwgMzYsIDIpO1xuICAgICAgbWFya1JvYWQodHgsIDM3LCAyKTtcbiAgICB9XG5cbiAgICAvLyBTZWNvbmRhcnkgV2VzdGVybiBOb3J0aC1Tb3V0aCByb2FkICh0eCA9IDE2Li4xNylcbiAgICBmb3IgKGxldCB0eSA9IDg7IHR5IDw9IDY2OyB0eSsrKSB7XG4gICAgICBtYXJrUm9hZCgxNiwgdHksIDEpO1xuICAgICAgbWFya1JvYWQoMTcsIHR5LCAxKTtcbiAgICB9XG5cbiAgICAvLyBTZWNvbmRhcnkgRWFzdGVybiBOb3J0aC1Tb3V0aCByb2FkICh0eCA9IDU5Li42MClcbiAgICBmb3IgKGxldCB0eSA9IDg7IHR5IDw9IDY2OyB0eSsrKSB7XG4gICAgICBtYXJrUm9hZCg1OSwgdHksIDEpO1xuICAgICAgbWFya1JvYWQoNjAsIHR5LCAxKTtcbiAgICB9XG5cbiAgICAvLyBTZWNvbmRhcnkgTm9ydGhlcm4gRWFzdC1XZXN0IHJvYWQgKHR5ID0gMTcuLjE4KVxuICAgIGZvciAobGV0IHR4ID0gODsgdHggPD0gNjY7IHR4KyspIHtcbiAgICAgIG1hcmtSb2FkKHR4LCAxNywgMik7XG4gICAgICBtYXJrUm9hZCh0eCwgMTgsIDIpO1xuICAgIH1cblxuICAgIC8vIFNlY29uZGFyeSBTb3V0aGVybiBFYXN0LVdlc3Qgcm9hZCAodHkgPSA1OC4uNTkpXG4gICAgZm9yIChsZXQgdHggPSA4OyB0eCA8PSA2NjsgdHgrKykge1xuICAgICAgbWFya1JvYWQodHgsIDU4LCAyKTtcbiAgICAgIG1hcmtSb2FkKHR4LCA1OSwgMik7XG4gICAgfVxuXG4gICAgLy8gMy4gQ29tYmluZSBpbnRvIFRlcnJhaW5UeXBlIGdyaWQgKFJvYWQgb3ZlciBXYXRlciA9PiBCcmlkZ2UpXG4gICAgZm9yIChsZXQgdHkgPSAwOyB0eSA8IEdSSURfQ09MUzsgdHkrKykge1xuICAgICAgZm9yIChsZXQgdHggPSAwOyB0eCA8IEdSSURfQ09MUzsgdHgrKykge1xuICAgICAgICBjb25zdCBpID0gdGhpcy5pZHgodHgsIHR5KTtcbiAgICAgICAgaWYgKHdhdGVyTWFza1tpXSAmJiByb2FkTWFza1tpXSkge1xuICAgICAgICAgIHRoaXMuZ3JpZFtpXSA9IFRlcnJhaW5UeXBlLkJSSURHRTtcbiAgICAgICAgICAvLyBQcmVmZXIgTlMgKDApIGlmIE5TIHJvYWQgYml0IHNldCBhbmQgRVcgbm90IHB1cmVseSBzZXRcbiAgICAgICAgICBjb25zdCBkaXIgPSByb2FkRGlyTWFza1tpXTtcbiAgICAgICAgICB0aGlzLmJyaWRnZU9yaWVudGF0aW9uW2ldID0gZGlyID09PSAyID8gMSA6IDA7XG4gICAgICAgIH0gZWxzZSBpZiAod2F0ZXJNYXNrW2ldKSB7XG4gICAgICAgICAgdGhpcy5ncmlkW2ldID0gVGVycmFpblR5cGUuV0FURVI7XG4gICAgICAgIH0gZWxzZSBpZiAocm9hZE1hc2tbaV0pIHtcbiAgICAgICAgICB0aGlzLmdyaWRbaV0gPSBUZXJyYWluVHlwZS5ST0FEO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZ3JpZFtpXSA9IFRlcnJhaW5UeXBlLkxBTkQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBDbGVhbiB1cCBicmlkZ2UgYXBwcm9hY2hlczogZW5zdXJlIHRpbGVzIGltbWVkaWF0ZWx5IGJlZm9yZS9hZnRlciBhIGJyaWRnZSBhbG9uZyBpdHMgYXhpcyBhcmUgd2Fsa2FibGUgUk9BRCAobm90IHdhdGVyKVxuICAgIC8vIGFuZCBlbnN1cmUgbm8gaXNvbGF0ZWQgMS10aWxlIGRpYWdvbmFsIHdhdGVyIHBpbmNoZXMgYmxvY2sgYnJpZGdlIGVudHJhbmNlc1xuICAgIGZvciAobGV0IHR5ID0gMTsgdHkgPCBHUklEX0NPTFMgLSAxOyB0eSsrKSB7XG4gICAgICBmb3IgKGxldCB0eCA9IDE7IHR4IDwgR1JJRF9DT0xTIC0gMTsgdHgrKykge1xuICAgICAgICBjb25zdCBpID0gdGhpcy5pZHgodHgsIHR5KTtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtpXSA9PT0gVGVycmFpblR5cGUuQlJJREdFKSB7XG4gICAgICAgICAgY29uc3QgaXNFVyA9IHRoaXMuYnJpZGdlT3JpZW50YXRpb25baV0gPT09IDE7XG4gICAgICAgICAgaWYgKGlzRVcpIHtcbiAgICAgICAgICAgIGlmICh0aGlzLmdyaWRbdGhpcy5pZHgodHgsIHR5IC0gMSldID09PSBUZXJyYWluVHlwZS5MQU5EKSB7XG4gICAgICAgICAgICAgIC8vIGtlZXAgYmFuayBjbGVhblxuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZiAodGhpcy5ncmlkW3RoaXMuaWR4KHR4IC0gMSwgdHkpXSA9PT0gVGVycmFpblR5cGUuTEFORCkge1xuICAgICAgICAgICAgICAvLyBrZWVwIGJhbmsgY2xlYW5cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0VGlsZSh0eDogbnVtYmVyLCB0eTogbnVtYmVyKTogVGVycmFpblR5cGUge1xuICAgIGlmICh0eCA8IDAgfHwgdHggPj0gR1JJRF9DT0xTIHx8IHR5IDwgMCB8fCB0eSA+PSBHUklEX0NPTFMpIHtcbiAgICAgIHJldHVybiBUZXJyYWluVHlwZS5MQU5EO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5ncmlkW3R5ICogR1JJRF9DT0xTICsgdHhdIGFzIFRlcnJhaW5UeXBlO1xuICB9XG5cbiAgcHVibGljIGdldEJyaWRnZU9yaWVudGF0aW9uKHR4OiBudW1iZXIsIHR5OiBudW1iZXIpOiBCcmlkZ2VPcmllbnRhdGlvbiB7XG4gICAgaWYgKHR4IDwgMCB8fCB0eCA+PSBHUklEX0NPTFMgfHwgdHkgPCAwIHx8IHR5ID49IEdSSURfQ09MUykgcmV0dXJuICducyc7XG4gICAgcmV0dXJuIHRoaXMuYnJpZGdlT3JpZW50YXRpb25bdHkgKiBHUklEX0NPTFMgKyB0eF0gPT09IDEgPyAnZXcnIDogJ25zJztcbiAgfVxuXG4gIHB1YmxpYyBnZXRUZXJyYWluQXQod3g6IG51bWJlciwgd3k6IG51bWJlcik6IFRlcnJhaW5UeXBlIHtcbiAgICBjb25zdCB0eCA9IE1hdGgubWF4KDAsIE1hdGgubWluKEdSSURfQ09MUyAtIDEsIE1hdGguZmxvb3Iod3ggLyBUSUxFX1NJWkUpKSk7XG4gICAgY29uc3QgdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBNYXRoLmZsb29yKHd5IC8gVElMRV9TSVpFKSkpO1xuICAgIHJldHVybiB0aGlzLmdyaWRbdHkgKiBHUklEX0NPTFMgKyB0eF0gYXMgVGVycmFpblR5cGU7XG4gIH1cblxuICBwdWJsaWMgaXNXYXRlckF0KHd4OiBudW1iZXIsIHd5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5nZXRUZXJyYWluQXQod3gsIHd5KSA9PT0gVGVycmFpblR5cGUuV0FURVI7XG4gIH1cblxuICBwdWJsaWMgaXNSb2FkT3JCcmlkZ2VBdCh3eDogbnVtYmVyLCB3eTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdCA9IHRoaXMuZ2V0VGVycmFpbkF0KHd4LCB3eSk7XG4gICAgcmV0dXJuIHQgPT09IFRlcnJhaW5UeXBlLlJPQUQgfHwgdCA9PT0gVGVycmFpblR5cGUuQlJJREdFO1xuICB9XG5cbiAgLyoqXG4gICAqIFJlc29sdmVzIGNpcmNsZSBjb2xsaXNpb24gYWdhaW5zdCBlaXRoZXIgV0FURVIgdGlsZXMgKHN0YXlJbldhdGVyPWZhbHNlLCBmb3IgcGxheWVyICYgZ3JvdW5kIGVuZW1pZXMpXG4gICAqIG9yIG5vbi1XQVRFUiB0aWxlcyAoc3RheUluV2F0ZXI9dHJ1ZSwgZm9yIGFxdWF0aWMgd2F0ZXItZHdlbGxpbmcgZW5lbWllcykuXG4gICAqL1xuICBwdWJsaWMgcmVzb2x2ZVRlcnJhaW5Db2xsaXNpb24oXG4gICAgcG9zOiBUZXJyYWluUG9pbnQsXG4gICAgcmFkaXVzOiBudW1iZXIsXG4gICAgc3RheUluV2F0ZXI6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG1pblR4ID0gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcigocG9zLnggLSByYWRpdXMpIC8gVElMRV9TSVpFKSk7XG4gICAgY29uc3QgbWF4VHggPSBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBNYXRoLmZsb29yKChwb3MueCArIHJhZGl1cykgLyBUSUxFX1NJWkUpKTtcbiAgICBjb25zdCBtaW5UeSA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoKHBvcy55IC0gcmFkaXVzKSAvIFRJTEVfU0laRSkpO1xuICAgIGNvbnN0IG1heFR5ID0gTWF0aC5taW4oR1JJRF9DT0xTIC0gMSwgTWF0aC5mbG9vcigocG9zLnkgKyByYWRpdXMpIC8gVElMRV9TSVpFKSk7XG5cbiAgICBjb25zdCByU3EgPSByYWRpdXMgKiByYWRpdXM7XG5cbiAgICBmb3IgKGxldCB0eSA9IG1pblR5OyB0eSA8PSBtYXhUeTsgdHkrKykge1xuICAgICAgY29uc3QgeTAgPSB0eSAqIFRJTEVfU0laRTtcbiAgICAgIGNvbnN0IHkxID0geTAgKyBUSUxFX1NJWkU7XG4gICAgICBjb25zdCByb3dPZmYgPSB0eSAqIEdSSURfQ09MUztcblxuICAgICAgZm9yIChsZXQgdHggPSBtaW5UeDsgdHggPD0gbWF4VHg7IHR4KyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuZ3JpZFtyb3dPZmYgKyB0eF07XG4gICAgICAgIGNvbnN0IGlzQmxvY2tlZCA9IHN0YXlJbldhdGVyXG4gICAgICAgICAgPyB0aWxlICE9PSBUZXJyYWluVHlwZS5XQVRFUlxuICAgICAgICAgIDogdGlsZSA9PT0gVGVycmFpblR5cGUuV0FURVI7XG4gICAgICAgIGlmICghaXNCbG9ja2VkKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCB4MCA9IHR4ICogVElMRV9TSVpFO1xuICAgICAgICBjb25zdCB4MSA9IHgwICsgVElMRV9TSVpFO1xuXG4gICAgICAgIGNvbnN0IGNsb3Nlc3RYID0gcG9zLnggPCB4MCA/IHgwIDogcG9zLnggPiB4MSA/IHgxIDogcG9zLng7XG4gICAgICAgIGNvbnN0IGNsb3Nlc3RZID0gcG9zLnkgPCB5MCA/IHkwIDogcG9zLnkgPiB5MSA/IHkxIDogcG9zLnk7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9zLnggLSBjbG9zZXN0WDtcbiAgICAgICAgY29uc3QgZHkgPSBwb3MueSAtIGNsb3Nlc3RZO1xuICAgICAgICBjb25zdCBkMiA9IGR4ICogZHggKyBkeSAqIGR5O1xuXG4gICAgICAgIGlmIChkMiA8IHJTcSkge1xuICAgICAgICAgIGlmIChkMiA+IDAuMDAwMSkge1xuICAgICAgICAgICAgY29uc3QgZCA9IE1hdGguc3FydChkMik7XG4gICAgICAgICAgICBjb25zdCBwdXNoID0gcmFkaXVzIC0gZDtcbiAgICAgICAgICAgIHBvcy54ICs9IChkeCAvIGQpICogcHVzaDtcbiAgICAgICAgICAgIHBvcy55ICs9IChkeSAvIGQpICogcHVzaDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gQ2VudGVyIGlzIGluc2lkZSB0aGUgYmxvY2tlZCB0aWxlOiBwdXNoIG91dCBhbG9uZyBuZWFyZXN0IGVkZ2VcbiAgICAgICAgICAgIGNvbnN0IGxlZnRQZW4gPSBwb3MueCAtIHgwO1xuICAgICAgICAgICAgY29uc3QgcmlnaHRQZW4gPSB4MSAtIHBvcy54O1xuICAgICAgICAgICAgY29uc3QgdG9wUGVuID0gcG9zLnkgLSB5MDtcbiAgICAgICAgICAgIGNvbnN0IGJvdHRvbVBlbiA9IHkxIC0gcG9zLnk7XG4gICAgICAgICAgICBjb25zdCBtaW5QZW4gPSBNYXRoLm1pbihsZWZ0UGVuLCByaWdodFBlbiwgdG9wUGVuLCBib3R0b21QZW4pO1xuICAgICAgICAgICAgaWYgKG1pblBlbiA9PT0gbGVmdFBlbikgcG9zLnggPSB4MCAtIHJhZGl1cztcbiAgICAgICAgICAgIGVsc2UgaWYgKG1pblBlbiA9PT0gcmlnaHRQZW4pIHBvcy54ID0geDEgKyByYWRpdXM7XG4gICAgICAgICAgICBlbHNlIGlmIChtaW5QZW4gPT09IHRvcFBlbikgcG9zLnkgPSB5MCAtIHJhZGl1cztcbiAgICAgICAgICAgIGVsc2UgcG9zLnkgPSB5MSArIHJhZGl1cztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogRmluZHMgYSB3YXRlciB0aWxlIGNlbnRlciB3aXRoaW4gW21pbkRpc3QsIG1heERpc3RdIG9mIChweCwgcHkpIGZvciBzcGF3bmluZyB3YXRlciBtb25zdGVycy5cbiAgICovXG4gIHB1YmxpYyBmaW5kV2F0ZXJTcGF3bk5lYXIoXG4gICAgcHg6IG51bWJlcixcbiAgICBweTogbnVtYmVyLFxuICAgIG1pbkRpc3Q6IG51bWJlcixcbiAgICBtYXhEaXN0OiBudW1iZXIsXG4gICk6IFRlcnJhaW5Qb2ludCB8IG51bGwge1xuICAgIGNvbnN0IHBjeCA9IE1hdGguZmxvb3IocHggLyBUSUxFX1NJWkUpO1xuICAgIGNvbnN0IHBjeSA9IE1hdGguZmxvb3IocHkgLyBUSUxFX1NJWkUpO1xuICAgIGNvbnN0IHRpbGVSYWRpdXMgPSBNYXRoLmNlaWwobWF4RGlzdCAvIFRJTEVfU0laRSk7XG4gICAgY29uc3QgbWluVHggPSBNYXRoLm1heCgyLCBwY3ggLSB0aWxlUmFkaXVzKTtcbiAgICBjb25zdCBtYXhUeCA9IE1hdGgubWluKEdSSURfQ09MUyAtIDMsIHBjeCArIHRpbGVSYWRpdXMpO1xuICAgIGNvbnN0IG1pblR5ID0gTWF0aC5tYXgoMiwgcGN5IC0gdGlsZVJhZGl1cyk7XG4gICAgY29uc3QgbWF4VHkgPSBNYXRoLm1pbihHUklEX0NPTFMgLSAzLCBwY3kgKyB0aWxlUmFkaXVzKTtcblxuICAgIGNvbnN0IG1pbkQyID0gbWluRGlzdCAqIG1pbkRpc3Q7XG4gICAgY29uc3QgbWF4RDIgPSBtYXhEaXN0ICogbWF4RGlzdDtcblxuICAgIGxldCBjaG9zZW5YID0gMDtcbiAgICBsZXQgY2hvc2VuWSA9IDA7XG4gICAgbGV0IG1hdGNoQ291bnQgPSAwO1xuXG4gICAgZm9yIChsZXQgdHkgPSBtaW5UeTsgdHkgPD0gbWF4VHk7IHR5KyspIHtcbiAgICAgIGNvbnN0IHd5ID0gdHkgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IHd5IC0gcHk7XG4gICAgICBjb25zdCBkeTIgPSBkeSAqIGR5O1xuICAgICAgaWYgKGR5MiA+IG1heEQyKSBjb250aW51ZTtcblxuICAgICAgZm9yIChsZXQgdHggPSBtaW5UeDsgdHggPD0gbWF4VHg7IHR4KyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFt0eSAqIEdSSURfQ09MUyArIHR4XSAhPT0gVGVycmFpblR5cGUuV0FURVIpIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIFByZWZlciB3YXRlciB0aWxlcyB3aXRoIGF0IGxlYXN0IDIgYWRqYWNlbnQgd2F0ZXIgdGlsZXMgc28gbW9uc3RlciBoYXMgc3dpbSByb29tXG4gICAgICAgIGxldCB3YXRlck5laWdoYm9ycyA9IDA7XG4gICAgICAgIGlmICh0aGlzLmdyaWRbdHkgKiBHUklEX0NPTFMgKyB0eCAtIDFdID09PSBUZXJyYWluVHlwZS5XQVRFUikgd2F0ZXJOZWlnaGJvcnMrKztcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFt0eSAqIEdSSURfQ09MUyArIHR4ICsgMV0gPT09IFRlcnJhaW5UeXBlLldBVEVSKSB3YXRlck5laWdoYm9ycysrO1xuICAgICAgICBpZiAodGhpcy5ncmlkWyh0eSAtIDEpICogR1JJRF9DT0xTICsgdHhdID09PSBUZXJyYWluVHlwZS5XQVRFUikgd2F0ZXJOZWlnaGJvcnMrKztcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFsodHkgKyAxKSAqIEdSSURfQ09MUyArIHR4XSA9PT0gVGVycmFpblR5cGUuV0FURVIpIHdhdGVyTmVpZ2hib3JzKys7XG4gICAgICAgIGlmICh3YXRlck5laWdoYm9ycyA8IDIpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHd4ID0gdHggKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgKiAwLjU7XG4gICAgICAgIGNvbnN0IGR4ID0gd3ggLSBweDtcbiAgICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkyO1xuICAgICAgICBpZiAoZDIgPCBtaW5EMiB8fCBkMiA+IG1heEQyKSBjb250aW51ZTtcblxuICAgICAgICAvLyBSZXNlcnZvaXIgc2FtcGxpbmc6IHVuaWZvcm0gcmFuZG9tIHNlbGVjdGlvbiB3aXRoIHplcm8gYXJyYXkgYWxsb2NhdGlvblxuICAgICAgICBtYXRjaENvdW50Kys7XG4gICAgICAgIGlmIChNYXRoLnJhbmRvbSgpICogbWF0Y2hDb3VudCA8IDEpIHtcbiAgICAgICAgICBjaG9zZW5YID0gd3g7XG4gICAgICAgICAgY2hvc2VuWSA9IHd5O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIG1hdGNoQ291bnQgPiAwID8geyB4OiBjaG9zZW5YLCB5OiBjaG9zZW5ZIH0gOiBudWxsO1xuICB9XG5cbiAgLyoqXG4gICAqIEZpbmRzIHRoZSBuZWFyZXN0IHdhbGthYmxlIG5vbi13YXRlciB0aWxlIGNlbnRlciB0byAod3gsIHd5KSwgdXNlZCB0byBnZW50bHkgd2FzaCB3YXRlciBkcm9wcyB0b3dhcmQgc2hvcmUuXG4gICAqL1xuICBwdWJsaWMgZmluZE5lYXJlc3RTaG9yZSh3eDogbnVtYmVyLCB3eTogbnVtYmVyLCBtYXhUaWxlUmFkaXVzID0gNik6IFRlcnJhaW5Qb2ludCB8IG51bGwge1xuICAgIGNvbnN0IGN4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oR1JJRF9DT0xTIC0gMSwgTWF0aC5mbG9vcih3eCAvIFRJTEVfU0laRSkpKTtcbiAgICBjb25zdCBjeSA9IE1hdGgubWF4KDAsIE1hdGgubWluKEdSSURfQ09MUyAtIDEsIE1hdGguZmxvb3Iod3kgLyBUSUxFX1NJWkUpKSk7XG5cbiAgICBsZXQgYmVzdFggPSAwO1xuICAgIGxldCBiZXN0WSA9IDA7XG4gICAgbGV0IGJlc3REMiA9IEluZmluaXR5O1xuXG4gICAgY29uc3QgbWluVHggPSBNYXRoLm1heCgxLCBjeCAtIG1heFRpbGVSYWRpdXMpO1xuICAgIGNvbnN0IG1heFR4ID0gTWF0aC5taW4oR1JJRF9DT0xTIC0gMiwgY3ggKyBtYXhUaWxlUmFkaXVzKTtcbiAgICBjb25zdCBtaW5UeSA9IE1hdGgubWF4KDEsIGN5IC0gbWF4VGlsZVJhZGl1cyk7XG4gICAgY29uc3QgbWF4VHkgPSBNYXRoLm1pbihHUklEX0NPTFMgLSAyLCBjeSArIG1heFRpbGVSYWRpdXMpO1xuXG4gICAgZm9yIChsZXQgdHkgPSBtaW5UeTsgdHkgPD0gbWF4VHk7IHR5KyspIHtcbiAgICAgIGNvbnN0IGx5ID0gdHkgKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgKiAwLjU7XG4gICAgICBjb25zdCBkeSA9IGx5IC0gd3k7XG4gICAgICBmb3IgKGxldCB0eCA9IG1pblR4OyB0eCA8PSBtYXhUeDsgdHgrKykge1xuICAgICAgICBpZiAodGhpcy5ncmlkW3R5ICogR1JJRF9DT0xTICsgdHhdID09PSBUZXJyYWluVHlwZS5XQVRFUikgY29udGludWU7XG4gICAgICAgIGNvbnN0IGx4ID0gdHggKiBUSUxFX1NJWkUgKyBUSUxFX1NJWkUgKiAwLjU7XG4gICAgICAgIGNvbnN0IGR4ID0gbHggLSB3eDtcbiAgICAgICAgY29uc3QgZDIgPSBkeCAqIGR4ICsgZHkgKiBkeTtcbiAgICAgICAgaWYgKGQyIDwgYmVzdEQyKSB7XG4gICAgICAgICAgYmVzdEQyID0gZDI7XG4gICAgICAgICAgYmVzdFggPSBseDtcbiAgICAgICAgICBiZXN0WSA9IGx5O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGJlc3REMiA8IEluZmluaXR5ID8geyB4OiBiZXN0WCwgeTogYmVzdFkgfSA6IG51bGw7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBHUklEX0NPTFMsXG4gIFRJTEVfU0laRSxcbiAgVGVycmFpblR5cGUsXG4gIFdPUkxEX0NFTlRFUixcbiAgV09STERfU0laRSxcbiAgV2lsZGVybmVzc1RlcnJhaW4sXG59IGZyb20gJy4vdGVycmFpbic7XG5cbmNvbnN0IENIVU5LX1RJTEVTID0gMTU7IC8vIDc1IC8gMTUgPSA1IGNodW5rcyBwZXIgYXhpc1xuY29uc3QgQ0hVTktfR1JJRCA9IEdSSURfQ09MUyAvIENIVU5LX1RJTEVTOyAvLyA1XG5jb25zdCBURVhFTF9QRVJfVElMRSA9IDMyOyAvLyBSZW5kZXJlZCBhdCBzY2FsZSAyID0+IDY0cHggcGVyIHRpbGVcbmNvbnN0IENIVU5LX1BYID0gQ0hVTktfVElMRVMgKiBURVhFTF9QRVJfVElMRTsgLy8gNDgwcHhcbmNvbnN0IENIVU5LX1dPUkxEID0gQ0hVTktfVElMRVMgKiBUSUxFX1NJWkU7IC8vIDk2MHB4XG5cbmV4cG9ydCBjbGFzcyBUZXJyYWluUmVuZGVyZXIge1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNodW5rSW1hZ2VzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGxhc3RDYW1NaW5DeCA9IC0xO1xuICBwcml2YXRlIGxhc3RDYW1NYXhDeCA9IC0xO1xuICBwcml2YXRlIGxhc3RDYW1NaW5DeSA9IC0xO1xuICBwcml2YXRlIGxhc3RDYW1NYXhDeSA9IC0xO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgcmVhZG9ubHkgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgICBwcml2YXRlIHJlYWRvbmx5IHRlcnJhaW46IFdpbGRlcm5lc3NUZXJyYWluLFxuICApIHt9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBBbmltYXRlZCB3YXRlciBiYWNrZHJvcCBiZW5lYXRoIGN1dC1vdXQgcml2ZXIvbGFrZSB0aWxlc1xuICAgIHRoaXMud2F0ZXJUaWxlID0gdGhpcy5zY2VuZS5hZGQudGlsZVNwcml0ZShcbiAgICAgIFdPUkxEX0NFTlRFUixcbiAgICAgIFdPUkxEX0NFTlRFUixcbiAgICAgIFdPUkxEX1NJWkUsXG4gICAgICBXT1JMRF9TSVpFLFxuICAgICAgJ3dhdGVyX3RpbGUnLFxuICAgICk7XG4gICAgdGhpcy53YXRlclRpbGUuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy53YXRlclRpbGUuc2V0VGlsZVNjYWxlKDAuMzUsIDAuMzUpO1xuXG4gICAgLy8gMi4gQnVpbGQgb3IgcmV1c2UgY2FjaGVkIDV4NSB0ZXJyYWluIGNodW5rcyAocGVyc2lzdGVkIGluIHNjZW5lLnRleHR1cmVzIGFjcm9zcyByZXN0YXJ0cylcbiAgICB0aGlzLmNodW5rSW1hZ2VzID0gW107XG4gICAgdGhpcy5sYXN0Q2FtTWluQ3ggPSAtMTtcbiAgICB0aGlzLmxhc3RDYW1NYXhDeCA9IC0xO1xuICAgIHRoaXMubGFzdENhbU1pbkN5ID0gLTE7XG4gICAgdGhpcy5sYXN0Q2FtTWF4Q3kgPSAtMTtcblxuICAgIGNvbnN0IG5lZWRzQmFrZSA9ICF0aGlzLnNjZW5lLnRleHR1cmVzLmV4aXN0cygndGVycmFpbl9jaHVua18wXzAnKTtcbiAgICBsZXQgZ3JvdW5kSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgSFRNTENhbnZhc0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgcm9hZEltZzogSFRNTEltYWdlRWxlbWVudCB8IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJyaWRnZUltZzogSFRNTEltYWdlRWxlbWVudCB8IEhUTUxDYW52YXNFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgICBpZiAobmVlZHNCYWtlKSB7XG4gICAgICBncm91bmRJbWcgPSB0aGlzLnNjZW5lLnRleHR1cmVzLmdldCgnZ3JvdW5kX3RpbGUnKS5nZXRTb3VyY2VJbWFnZSgpIGFzXG4gICAgICAgIHwgSFRNTEltYWdlRWxlbWVudFxuICAgICAgICB8IEhUTUxDYW52YXNFbGVtZW50O1xuICAgICAgcm9hZEltZyA9IHRoaXMuc2NlbmUudGV4dHVyZXMuZ2V0KCdyb2FkX3RpbGUnKS5nZXRTb3VyY2VJbWFnZSgpIGFzXG4gICAgICAgIHwgSFRNTEltYWdlRWxlbWVudFxuICAgICAgICB8IEhUTUxDYW52YXNFbGVtZW50O1xuICAgICAgYnJpZGdlSW1nID0gdGhpcy5zY2VuZS50ZXh0dXJlcy5nZXQoJ2JyaWRnZV9zcHJpdGUnKS5nZXRTb3VyY2VJbWFnZSgpIGFzXG4gICAgICAgIHwgSFRNTEltYWdlRWxlbWVudFxuICAgICAgICB8IEhUTUxDYW52YXNFbGVtZW50O1xuICAgIH1cblxuICAgIGZvciAobGV0IGN5ID0gMDsgY3kgPCBDSFVOS19HUklEOyBjeSsrKSB7XG4gICAgICBmb3IgKGxldCBjeCA9IDA7IGN4IDwgQ0hVTktfR1JJRDsgY3grKykge1xuICAgICAgICBjb25zdCBrZXkgPSBgdGVycmFpbl9jaHVua18ke2N4fV8ke2N5fWA7XG4gICAgICAgIGlmICghdGhpcy5zY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSAmJiBncm91bmRJbWcgJiYgcm9hZEltZyAmJiBicmlkZ2VJbWcpIHtcbiAgICAgICAgICB0aGlzLmJha2VDaHVua1RleHR1cmUoa2V5LCBjeCwgY3ksIGdyb3VuZEltZywgcm9hZEltZywgYnJpZGdlSW1nKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLnNjZW5lLmFkZC5pbWFnZShcbiAgICAgICAgICBjeCAqIENIVU5LX1dPUkxELFxuICAgICAgICAgIGN5ICogQ0hVTktfV09STEQsXG4gICAgICAgICAga2V5LFxuICAgICAgICApO1xuICAgICAgICBpbWcuc2V0T3JpZ2luKDAsIDApO1xuICAgICAgICBpbWcuc2V0U2NhbGUoMik7XG4gICAgICAgIGltZy5zZXREZXB0aCgxKTtcbiAgICAgICAgdGhpcy5jaHVua0ltYWdlcy5wdXNoKGltZyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGUoMC4wMTYpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gR2VudGxlIHJpdmVyIGZsb3cgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMud2F0ZXJUaWxlKSB7XG4gICAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25YICs9IDE2ICogZHQ7XG4gICAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25ZICs9IDYgKiBkdDtcbiAgICB9XG5cbiAgICAvLyBDdWxsIG9mZi1jYW1lcmEgdGVycmFpbiBjaHVua3Mgc28gb25seSAxLTQgY2h1bmtzIHN1Ym1pdCBwZXIgZnJhbWVcbiAgICBjb25zdCBjYW0gPSB0aGlzLnNjZW5lLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCBtaW5DeCA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoKGNhbS5zY3JvbGxYIC0gNjQpIC8gQ0hVTktfV09STEQpKTtcbiAgICBjb25zdCBtYXhDeCA9IE1hdGgubWluKENIVU5LX0dSSUQgLSAxLCBNYXRoLmZsb29yKChjYW0uc2Nyb2xsWCArIGNhbS53aWR0aCArIDY0KSAvIENIVU5LX1dPUkxEKSk7XG4gICAgY29uc3QgbWluQ3kgPSBNYXRoLm1heCgwLCBNYXRoLmZsb29yKChjYW0uc2Nyb2xsWSAtIDY0KSAvIENIVU5LX1dPUkxEKSk7XG4gICAgY29uc3QgbWF4Q3kgPSBNYXRoLm1pbihDSFVOS19HUklEIC0gMSwgTWF0aC5mbG9vcigoY2FtLnNjcm9sbFkgKyBjYW0uaGVpZ2h0ICsgNjQpIC8gQ0hVTktfV09STEQpKTtcblxuICAgIGlmIChcbiAgICAgIG1pbkN4ICE9PSB0aGlzLmxhc3RDYW1NaW5DeCB8fFxuICAgICAgbWF4Q3ggIT09IHRoaXMubGFzdENhbU1heEN4IHx8XG4gICAgICBtaW5DeSAhPT0gdGhpcy5sYXN0Q2FtTWluQ3kgfHxcbiAgICAgIG1heEN5ICE9PSB0aGlzLmxhc3RDYW1NYXhDeVxuICAgICkge1xuICAgICAgdGhpcy5sYXN0Q2FtTWluQ3ggPSBtaW5DeDtcbiAgICAgIHRoaXMubGFzdENhbU1heEN4ID0gbWF4Q3g7XG4gICAgICB0aGlzLmxhc3RDYW1NaW5DeSA9IG1pbkN5O1xuICAgICAgdGhpcy5sYXN0Q2FtTWF4Q3kgPSBtYXhDeTtcblxuICAgICAgZm9yIChsZXQgY3kgPSAwOyBjeSA8IENIVU5LX0dSSUQ7IGN5KyspIHtcbiAgICAgICAgZm9yIChsZXQgY3ggPSAwOyBjeCA8IENIVU5LX0dSSUQ7IGN4KyspIHtcbiAgICAgICAgICBjb25zdCB2aXMgPSBjeCA+PSBtaW5DeCAmJiBjeCA8PSBtYXhDeCAmJiBjeSA+PSBtaW5DeSAmJiBjeSA8PSBtYXhDeTtcbiAgICAgICAgICB0aGlzLmNodW5rSW1hZ2VzW2N5ICogQ0hVTktfR1JJRCArIGN4XS5zZXRWaXNpYmxlKHZpcyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhc2gyZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGggPSAoeCAqIDM3NDc2MTM5MyArIHkgKiA2NjgyNjUyNjMpIF4gMHg1YmYwMzYzNTtcbiAgICBoID0gKGggXiAoaCA+PiAxMykpICogMTI3NDEyNjE3NztcbiAgICByZXR1cm4gKChoIF4gKGggPj4gMTYpKSA+Pj4gMCkgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHJpdmF0ZSBiYWtlQ2h1bmtUZXh0dXJlKFxuICAgIGtleTogc3RyaW5nLFxuICAgIGNodW5rWDogbnVtYmVyLFxuICAgIGNodW5rWTogbnVtYmVyLFxuICAgIGdyb3VuZEltZzogSFRNTEltYWdlRWxlbWVudCB8IEhUTUxDYW52YXNFbGVtZW50LFxuICAgIHJvYWRJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudCxcbiAgICBicmlkZ2VJbWc6IEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdGV4ID0gdGhpcy5zY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCBDSFVOS19QWCwgQ0hVTktfUFgpO1xuICAgIGlmICghdGV4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICBjdHguaW1hZ2VTbW9vdGhpbmdFbmFibGVkID0gZmFsc2U7XG5cbiAgICBjb25zdCBzdGFydFR4ID0gY2h1bmtYICogQ0hVTktfVElMRVM7XG4gICAgY29uc3Qgc3RhcnRUeSA9IGNodW5rWSAqIENIVU5LX1RJTEVTO1xuXG4gICAgLy8gU3RlcCAxOiBUaWxlIGJhc2UgZ3Jhc3MgdGV4dHVyZSBzZWFtbGVzc2x5IGFjcm9zcyB0aGUgY2h1bmsgKDI0MHB4IHJlcGVhdCA9PiA0ODBweCB3b3JsZClcbiAgICBjb25zdCBncm91bmRUaWxlRHJhd1NpemUgPSAyNDA7XG4gICAgZm9yIChsZXQgcHkgPSAwOyBweSA8IENIVU5LX1BYOyBweSArPSBncm91bmRUaWxlRHJhd1NpemUpIHtcbiAgICAgIGZvciAobGV0IHB4ID0gMDsgcHggPCBDSFVOS19QWDsgcHggKz0gZ3JvdW5kVGlsZURyYXdTaXplKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoZ3JvdW5kSW1nLCBweCwgcHksIGdyb3VuZFRpbGVEcmF3U2l6ZSwgZ3JvdW5kVGlsZURyYXdTaXplKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdGVwIDI6IFBhaW50IHJvYWQgdGlsZXMgdXNpbmcgcm9hZF90aWxlIHRleHR1cmUgd2l0aCBvcmdhbmljIHBpeGVsYXRlZCBib3JkZXJzXG4gICAgY29uc3Qgcm9hZERyYXdTaXplID0gMTYwO1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGx5ID0gMDsgbHkgPCBDSFVOS19USUxFUzsgbHkrKykge1xuICAgICAgY29uc3QgdHkgPSBzdGFydFR5ICsgbHk7XG4gICAgICBmb3IgKGxldCBseCA9IDA7IGx4IDwgQ0hVTktfVElMRVM7IGx4KyspIHtcbiAgICAgICAgY29uc3QgdHggPSBzdGFydFR4ICsgbHg7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkpO1xuICAgICAgICBpZiAodCAhPT0gVGVycmFpblR5cGUuUk9BRCkgY29udGludWU7XG5cbiAgICAgICAgY29uc3QgcHggPSBseCAqIFRFWEVMX1BFUl9USUxFO1xuICAgICAgICBjb25zdCBweSA9IGx5ICogVEVYRUxfUEVSX1RJTEU7XG4gICAgICAgIGN0eC5yZWN0KHB4LCBweSwgVEVYRUxfUEVSX1RJTEUsIFRFWEVMX1BFUl9USUxFKTtcblxuICAgICAgICAvLyBPcmdhbmljIHBpeGVsYXRlZCBlZGdlIG92ZXJsYXAgb250byBhZGphY2VudCBncmFzcyB0aWxlc1xuICAgICAgICBjb25zdCBuVG9wID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHgsIHR5IC0gMSkgPT09IFRlcnJhaW5UeXBlLkxBTkQ7XG4gICAgICAgIGNvbnN0IG5Cb3QgPSB0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkgKyAxKSA9PT0gVGVycmFpblR5cGUuTEFORDtcbiAgICAgICAgY29uc3QgbkxlZnQgPSB0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCAtIDEsIHR5KSA9PT0gVGVycmFpblR5cGUuTEFORDtcbiAgICAgICAgY29uc3QgblJpZ2h0ID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHggKyAxLCB0eSkgPT09IFRlcnJhaW5UeXBlLkxBTkQ7XG4gICAgICAgIGlmIChuVG9wKSB7XG4gICAgICAgICAgZm9yIChsZXQgc3ggPSAwOyBzeCA8IFRFWEVMX1BFUl9USUxFOyBzeCArPSA0KSB7XG4gICAgICAgICAgICBpZiAodGhpcy5oYXNoMmQodHggKiAxMSArIHN4LCB0eSAqIDcpID4gMC4zNSkgY3R4LnJlY3QocHggKyBzeCwgcHkgLSAyLCA0LCAyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG5Cb3QpIHtcbiAgICAgICAgICBmb3IgKGxldCBzeCA9IDA7IHN4IDwgVEVYRUxfUEVSX1RJTEU7IHN4ICs9IDQpIHtcbiAgICAgICAgICAgIGlmICh0aGlzLmhhc2gyZCh0eCAqIDEzICsgc3gsIHR5ICogOSkgPiAwLjM1KSBjdHgucmVjdChweCArIHN4LCBweSArIFRFWEVMX1BFUl9USUxFLCA0LCAyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKG5MZWZ0KSB7XG4gICAgICAgICAgZm9yIChsZXQgc3kgPSAwOyBzeSA8IFRFWEVMX1BFUl9USUxFOyBzeSArPSA0KSB7XG4gICAgICAgICAgICBpZiAodGhpcy5oYXNoMmQodHggKiAxNywgdHkgKiAxOSArIHN5KSA+IDAuMzUpIGN0eC5yZWN0KHB4IC0gMiwgcHkgKyBzeSwgMiwgNCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChuUmlnaHQpIHtcbiAgICAgICAgICBmb3IgKGxldCBzeSA9IDA7IHN5IDwgVEVYRUxfUEVSX1RJTEU7IHN5ICs9IDQpIHtcbiAgICAgICAgICAgIGlmICh0aGlzLmhhc2gyZCh0eCAqIDIzLCB0eSAqIDI5ICsgc3kpID4gMC4zNSkgY3R4LnJlY3QocHggKyBURVhFTF9QRVJfVElMRSwgcHkgKyBzeSwgMiwgNCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5jbGlwKCk7XG4gICAgZm9yIChsZXQgcHkgPSAwOyBweSA8IENIVU5LX1BYOyBweSArPSByb2FkRHJhd1NpemUpIHtcbiAgICAgIGZvciAobGV0IHB4ID0gMDsgcHggPCBDSFVOS19QWDsgcHggKz0gcm9hZERyYXdTaXplKSB7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2Uocm9hZEltZywgcHgsIHB5LCByb2FkRHJhd1NpemUsIHJvYWREcmF3U2l6ZSk7XG4gICAgICB9XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBTdGVwIDM6IFN1YnRsZSBkYXJrIGVhcnRoIGN1cmIgYWxvbmcgcm9hZC10by1ncmFzcyBlZGdlcyBmb3IgcmVhZGFiaWxpdHlcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNDIsIDI4LCAxNiwgMC40MiknO1xuICAgIGZvciAobGV0IGx5ID0gMDsgbHkgPCBDSFVOS19USUxFUzsgbHkrKykge1xuICAgICAgY29uc3QgdHkgPSBzdGFydFR5ICsgbHk7XG4gICAgICBmb3IgKGxldCBseCA9IDA7IGx4IDwgQ0hVTktfVElMRVM7IGx4KyspIHtcbiAgICAgICAgY29uc3QgdHggPSBzdGFydFR4ICsgbHg7XG4gICAgICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkpICE9PSBUZXJyYWluVHlwZS5ST0FEKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgcHggPSBseCAqIFRFWEVMX1BFUl9USUxFO1xuICAgICAgICBjb25zdCBweSA9IGx5ICogVEVYRUxfUEVSX1RJTEU7XG4gICAgICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkgLSAxKSA9PT0gVGVycmFpblR5cGUuTEFORCkgY3R4LmZpbGxSZWN0KHB4LCBweSwgVEVYRUxfUEVSX1RJTEUsIDIpO1xuICAgICAgICBpZiAodGhpcy50ZXJyYWluLmdldFRpbGUodHgsIHR5ICsgMSkgPT09IFRlcnJhaW5UeXBlLkxBTkQpIGN0eC5maWxsUmVjdChweCwgcHkgKyBURVhFTF9QRVJfVElMRSAtIDIsIFRFWEVMX1BFUl9USUxFLCAyKTtcbiAgICAgICAgaWYgKHRoaXMudGVycmFpbi5nZXRUaWxlKHR4IC0gMSwgdHkpID09PSBUZXJyYWluVHlwZS5MQU5EKSBjdHguZmlsbFJlY3QocHgsIHB5LCAyLCBURVhFTF9QRVJfVElMRSk7XG4gICAgICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCArIDEsIHR5KSA9PT0gVGVycmFpblR5cGUuTEFORCkgY3R4LmZpbGxSZWN0KHB4ICsgVEVYRUxfUEVSX1RJTEUgLSAyLCBweSwgMiwgVEVYRUxfUEVSX1RJTEUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN0ZXAgNDogQ2FydmUgd2F0ZXIgJiBicmlkZ2Ugb3BlbmluZ3Mgc28gYW5pbWF0ZWQgd2F0ZXIgc2hvd3MgYmVuZWF0aFxuICAgIGZvciAobGV0IGx5ID0gMDsgbHkgPCBDSFVOS19USUxFUzsgbHkrKykge1xuICAgICAgY29uc3QgdHkgPSBzdGFydFR5ICsgbHk7XG4gICAgICBmb3IgKGxldCBseCA9IDA7IGx4IDwgQ0hVTktfVElMRVM7IGx4KyspIHtcbiAgICAgICAgY29uc3QgdHggPSBzdGFydFR4ICsgbHg7XG4gICAgICAgIGNvbnN0IHQgPSB0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkpO1xuICAgICAgICBpZiAodCA9PT0gVGVycmFpblR5cGUuV0FURVIgfHwgdCA9PT0gVGVycmFpblR5cGUuQlJJREdFKSB7XG4gICAgICAgICAgY3R4LmNsZWFyUmVjdChseCAqIFRFWEVMX1BFUl9USUxFLCBseSAqIFRFWEVMX1BFUl9USUxFLCBURVhFTF9QRVJfVElMRSwgVEVYRUxfUEVSX1RJTEUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RlcCA1OiBQYWludCBwaXhlbC1hcnQgcml2ZXJiYW5rcyAmIHNoYWxsb3cgZm9hbSBlZGdlcyBhcm91bmQgd2F0ZXIgKHdpdGggc3RlcHBlZCBjb3JuZXIgcm91bmRpbmcpXG4gICAgY29uc3QgaXNEcnlMYW5kID0gKHR4OiBudW1iZXIsIHR5OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkpO1xuICAgICAgcmV0dXJuIHQgPT09IFRlcnJhaW5UeXBlLkxBTkQgfHwgdCA9PT0gVGVycmFpblR5cGUuUk9BRDtcbiAgICB9O1xuXG4gICAgZm9yIChsZXQgbHkgPSAwOyBseSA8IENIVU5LX1RJTEVTOyBseSsrKSB7XG4gICAgICBjb25zdCB0eSA9IHN0YXJ0VHkgKyBseTtcbiAgICAgIGZvciAobGV0IGx4ID0gMDsgbHggPCBDSFVOS19USUxFUzsgbHgrKykge1xuICAgICAgICBjb25zdCB0eCA9IHN0YXJ0VHggKyBseDtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMudGVycmFpbi5nZXRUaWxlKHR4LCB0eSk7XG4gICAgICAgIGNvbnN0IHB4ID0gbHggKiBURVhFTF9QRVJfVElMRTtcbiAgICAgICAgY29uc3QgcHkgPSBseSAqIFRFWEVMX1BFUl9USUxFO1xuXG4gICAgICAgIGlmIChpc0RyeUxhbmQodHgsIHR5KSkge1xuICAgICAgICAgIC8vIERhcmsgd2V0IGVhcnRoIHJpbSBhbG9uZyBsYW5kIGVkZ2VzIGJvcmRlcmluZyB3YXRlclxuICAgICAgICAgIGNvbnN0IHdOID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHgsIHR5IC0gMSkgPT09IFRlcnJhaW5UeXBlLldBVEVSO1xuICAgICAgICAgIGNvbnN0IHdTID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHgsIHR5ICsgMSkgPT09IFRlcnJhaW5UeXBlLldBVEVSO1xuICAgICAgICAgIGNvbnN0IHdXID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHggLSAxLCB0eSkgPT09IFRlcnJhaW5UeXBlLldBVEVSO1xuICAgICAgICAgIGNvbnN0IHdFID0gdGhpcy50ZXJyYWluLmdldFRpbGUodHggKyAxLCB0eSkgPT09IFRlcnJhaW5UeXBlLldBVEVSO1xuXG4gICAgICAgICAgLy8gQ2hhbWZlciBjb252ZXggbGFuZCBjb3JuZXJzIHByb3RydWRpbmcgaW50byB3YXRlciBvbiB0d28gYWRqYWNlbnQgc2lkZXNcbiAgICAgICAgICBpZiAod04gJiYgd1cpIGN0eC5jbGVhclJlY3QocHgsIHB5LCA2LCA2KTtcbiAgICAgICAgICBpZiAod04gJiYgd0UpIGN0eC5jbGVhclJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDYsIHB5LCA2LCA2KTtcbiAgICAgICAgICBpZiAod1MgJiYgd1cpIGN0eC5jbGVhclJlY3QocHgsIHB5ICsgVEVYRUxfUEVSX1RJTEUgLSA2LCA2LCA2KTtcbiAgICAgICAgICBpZiAod1MgJiYgd0UpIGN0eC5jbGVhclJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDYsIHB5ICsgVEVYRUxfUEVSX1RJTEUgLSA2LCA2LCA2KTtcblxuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzNiMmUxYic7XG4gICAgICAgICAgaWYgKHdOKSBjdHguZmlsbFJlY3QocHgsIHB5LCBURVhFTF9QRVJfVElMRSwgMyk7XG4gICAgICAgICAgaWYgKHdTKSBjdHguZmlsbFJlY3QocHgsIHB5ICsgVEVYRUxfUEVSX1RJTEUgLSAzLCBURVhFTF9QRVJfVElMRSwgMyk7XG4gICAgICAgICAgaWYgKHdXKSBjdHguZmlsbFJlY3QocHgsIHB5LCAzLCBURVhFTF9QRVJfVElMRSk7XG4gICAgICAgICAgaWYgKHdFKSBjdHguZmlsbFJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDMsIHB5LCAzLCBURVhFTF9QRVJfVElMRSk7XG5cbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM1YzRiMmMnO1xuICAgICAgICAgIGlmICh3TikgY3R4LmZpbGxSZWN0KHB4LCBweSArIDMsIFRFWEVMX1BFUl9USUxFLCAyKTtcbiAgICAgICAgICBpZiAod1MpIGN0eC5maWxsUmVjdChweCwgcHkgKyBURVhFTF9QRVJfVElMRSAtIDUsIFRFWEVMX1BFUl9USUxFLCAyKTtcbiAgICAgICAgICBpZiAod1cpIGN0eC5maWxsUmVjdChweCArIDMsIHB5LCAyLCBURVhFTF9QRVJfVElMRSk7XG4gICAgICAgICAgaWYgKHdFKSBjdHguZmlsbFJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDUsIHB5LCAyLCBURVhFTF9QRVJfVElMRSk7XG5cbiAgICAgICAgICAvLyBSZS1jYXJ2ZSBvdXRlciA0eDQgY2hhbWZlcmVkIGNvcm5lciBhZnRlciByaW0gc3Ryb2tlICsgZHJhdyBkaWFnb25hbCBiYW5rIGVkZ2VcbiAgICAgICAgICBpZiAod04gJiYgd1cpIHtcbiAgICAgICAgICAgIGN0eC5jbGVhclJlY3QocHgsIHB5LCA0LCA0KTtcbiAgICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzNiMmUxYic7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyA0LCBweSwgMywgMyk7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHgsIHB5ICsgNCwgMywgMyk7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyAyLCBweSArIDIsIDQsIDQpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAod04gJiYgd0UpIHtcbiAgICAgICAgICAgIGN0eC5jbGVhclJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDQsIHB5LCA0LCA0KTtcbiAgICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzNiMmUxYic7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDcsIHB5LCAzLCAzKTtcbiAgICAgICAgICAgIGN0eC5maWxsUmVjdChweCArIFRFWEVMX1BFUl9USUxFIC0gMywgcHkgKyA0LCAzLCAzKTtcbiAgICAgICAgICAgIGN0eC5maWxsUmVjdChweCArIFRFWEVMX1BFUl9USUxFIC0gNiwgcHkgKyAyLCA0LCA0KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHdTICYmIHdXKSB7XG4gICAgICAgICAgICBjdHguY2xlYXJSZWN0KHB4LCBweSArIFRFWEVMX1BFUl9USUxFIC0gNCwgNCwgNCk7XG4gICAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzYjJlMWInO1xuICAgICAgICAgICAgY3R4LmZpbGxSZWN0KHB4ICsgNCwgcHkgKyBURVhFTF9QRVJfVElMRSAtIDMsIDMsIDMpO1xuICAgICAgICAgICAgY3R4LmZpbGxSZWN0KHB4LCBweSArIFRFWEVMX1BFUl9USUxFIC0gNywgMywgMyk7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyAyLCBweSArIFRFWEVMX1BFUl9USUxFIC0gNiwgNCwgNCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh3UyAmJiB3RSkge1xuICAgICAgICAgICAgY3R4LmNsZWFyUmVjdChweCArIFRFWEVMX1BFUl9USUxFIC0gNCwgcHkgKyBURVhFTF9QRVJfVElMRSAtIDQsIDQsIDQpO1xuICAgICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2IyZTFiJztcbiAgICAgICAgICAgIGN0eC5maWxsUmVjdChweCArIFRFWEVMX1BFUl9USUxFIC0gNywgcHkgKyBURVhFTF9QRVJfVElMRSAtIDMsIDMsIDMpO1xuICAgICAgICAgICAgY3R4LmZpbGxSZWN0KHB4ICsgVEVYRUxfUEVSX1RJTEUgLSAzLCBweSArIFRFWEVMX1BFUl9USUxFIC0gNywgMywgMyk7XG4gICAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyBURVhFTF9QRVJfVElMRSAtIDYsIHB5ICsgVEVYRUxfUEVSX1RJTEUgLSA2LCA0LCA0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAodCA9PT0gVGVycmFpblR5cGUuV0FURVIpIHtcbiAgICAgICAgICAvLyBQYWxlIHNob3JlbGluZSBmb2FtIGhpZ2hsaWdodCBpbnNpZGUgd2F0ZXIgYm9yZGVyaW5nIGRyeSBsYW5kXG4gICAgICAgICAgY29uc3QgbE4gPSBpc0RyeUxhbmQodHgsIHR5IC0gMSk7XG4gICAgICAgICAgY29uc3QgbFMgPSBpc0RyeUxhbmQodHgsIHR5ICsgMSk7XG4gICAgICAgICAgY29uc3QgbFcgPSBpc0RyeUxhbmQodHggLSAxLCB0eSk7XG4gICAgICAgICAgY29uc3QgbEUgPSBpc0RyeUxhbmQodHggKyAxLCB0eSk7XG5cbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQyLCAyMzIsIDI0NSwgMC40OCknO1xuICAgICAgICAgIGlmIChsTikgY3R4LmZpbGxSZWN0KHB4LCBweSwgVEVYRUxfUEVSX1RJTEUsIDIpO1xuICAgICAgICAgIGlmIChsUykgY3R4LmZpbGxSZWN0KHB4LCBweSArIFRFWEVMX1BFUl9USUxFIC0gMiwgVEVYRUxfUEVSX1RJTEUsIDIpO1xuICAgICAgICAgIGlmIChsVykgY3R4LmZpbGxSZWN0KHB4LCBweSwgMiwgVEVYRUxfUEVSX1RJTEUpO1xuICAgICAgICAgIGlmIChsRSkgY3R4LmZpbGxSZWN0KHB4ICsgVEVYRUxfUEVSX1RJTEUgLSAyLCBweSwgMiwgVEVYRUxfUEVSX1RJTEUpO1xuXG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCA0NSwgNjYsIDAuMzIpJztcbiAgICAgICAgICBpZiAobE4pIGN0eC5maWxsUmVjdChweCwgcHkgKyAyLCBURVhFTF9QRVJfVElMRSwgMik7XG4gICAgICAgICAgaWYgKGxXKSBjdHguZmlsbFJlY3QocHggKyAyLCBweSwgMiwgVEVYRUxfUEVSX1RJTEUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RlcCA2OiBEcmF3IHdvb2RlbiBicmlkZ2VzIHNwYW5uaW5nIGFjcm9zcyB3YXRlciAoY3JvcHBlZCB0byBicmlkZ2UgYm91bmRzIHg9MzQseT00LHc9MTg3LGg9MjQ3KVxuICAgIC8vIEl0ZXJhdGUgLTEuLkNIVU5LX1RJTEVTIHNvIDItdGlsZS13aWRlIGJyaWRnZXMgc3Bhbm5pbmcgY2h1bmsgYm9yZGVycyBkcmF3IHNlYW1sZXNzbHkgaW4gYm90aCBjaHVua3NcbiAgICBjb25zdCBzcmNYID0gMzQ7XG4gICAgY29uc3Qgc3JjWSA9IDQ7XG4gICAgY29uc3Qgc3JjVyA9IDE4NztcbiAgICBjb25zdCBzcmNIID0gMjQ3O1xuXG4gICAgZm9yIChsZXQgbHkgPSAtMTsgbHkgPD0gQ0hVTktfVElMRVM7IGx5KyspIHtcbiAgICAgIGNvbnN0IHR5ID0gc3RhcnRUeSArIGx5O1xuICAgICAgZm9yIChsZXQgbHggPSAtMTsgbHggPD0gQ0hVTktfVElMRVM7IGx4KyspIHtcbiAgICAgICAgY29uc3QgdHggPSBzdGFydFR4ICsgbHg7XG4gICAgICAgIGlmICh0aGlzLnRlcnJhaW4uZ2V0VGlsZSh0eCwgdHkpICE9PSBUZXJyYWluVHlwZS5CUklER0UpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IG9yaWVudCA9IHRoaXMudGVycmFpbi5nZXRCcmlkZ2VPcmllbnRhdGlvbih0eCwgdHkpO1xuICAgICAgICBpZiAob3JpZW50ID09PSAnbnMnKSB7XG4gICAgICAgICAgLy8gRHJhdyBmdWxsIDItdGlsZS13aWRlIE5TIGJyaWRnZSBvbmNlIGF0IHRoZSBsZWZ0IGJyaWRnZSB0aWxlXG4gICAgICAgICAgY29uc3QgbGVmdElzQnJpZGdlID1cbiAgICAgICAgICAgIHRoaXMudGVycmFpbi5nZXRUaWxlKHR4IC0gMSwgdHkpID09PSBUZXJyYWluVHlwZS5CUklER0UgJiZcbiAgICAgICAgICAgIHRoaXMudGVycmFpbi5nZXRCcmlkZ2VPcmllbnRhdGlvbih0eCAtIDEsIHR5KSA9PT0gJ25zJztcbiAgICAgICAgICBpZiAobGVmdElzQnJpZGdlKSBjb250aW51ZTtcblxuICAgICAgICAgIGNvbnN0IHJpZ2h0SXNCcmlkZ2UgPVxuICAgICAgICAgICAgdGhpcy50ZXJyYWluLmdldFRpbGUodHggKyAxLCB0eSkgPT09IFRlcnJhaW5UeXBlLkJSSURHRSAmJlxuICAgICAgICAgICAgdGhpcy50ZXJyYWluLmdldEJyaWRnZU9yaWVudGF0aW9uKHR4ICsgMSwgdHkpID09PSAnbnMnO1xuICAgICAgICAgIGNvbnN0IHNwYW5UaWxlcyA9IHJpZ2h0SXNCcmlkZ2UgPyAyIDogMTtcbiAgICAgICAgICBjb25zdCBweCA9IGx4ICogVEVYRUxfUEVSX1RJTEUgLSAyO1xuICAgICAgICAgIGNvbnN0IHB5ID0gbHkgKiBURVhFTF9QRVJfVElMRTtcbiAgICAgICAgICBjb25zdCBkdyA9IHNwYW5UaWxlcyAqIFRFWEVMX1BFUl9USUxFICsgNDtcbiAgICAgICAgICBjb25zdCBkaCA9IFRFWEVMX1BFUl9USUxFICsgMTtcblxuICAgICAgICAgIC8vIENhc3Qgd2F0ZXIgc2hhZG93IHVuZGVyIGJyaWRnZVxuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1LCAxOCwgMjgsIDAuNDIpJztcbiAgICAgICAgICBjdHguZmlsbFJlY3QocHggKyAyLCBweSArIDMsIGR3LCBkaCk7XG4gICAgICAgICAgY3R4LmRyYXdJbWFnZShicmlkZ2VJbWcsIHNyY1gsIHNyY1ksIHNyY1csIHNyY0gsIHB4LCBweSwgZHcsIGRoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBEcmF3IGZ1bGwgMi10aWxlLXRhbGwgRVcgYnJpZGdlIHJvdGF0ZWQgOTAgZGVnIG9uY2UgYXQgdGhlIHRvcCBicmlkZ2UgdGlsZVxuICAgICAgICAgIGNvbnN0IHRvcElzQnJpZGdlID1cbiAgICAgICAgICAgIHRoaXMudGVycmFpbi5nZXRUaWxlKHR4LCB0eSAtIDEpID09PSBUZXJyYWluVHlwZS5CUklER0UgJiZcbiAgICAgICAgICAgIHRoaXMudGVycmFpbi5nZXRCcmlkZ2VPcmllbnRhdGlvbih0eCwgdHkgLSAxKSA9PT0gJ2V3JztcbiAgICAgICAgICBpZiAodG9wSXNCcmlkZ2UpIGNvbnRpbnVlO1xuXG4gICAgICAgICAgY29uc3QgYm90SXNCcmlkZ2UgPVxuICAgICAgICAgICAgdGhpcy50ZXJyYWluLmdldFRpbGUodHgsIHR5ICsgMSkgPT09IFRlcnJhaW5UeXBlLkJSSURHRSAmJlxuICAgICAgICAgICAgdGhpcy50ZXJyYWluLmdldEJyaWRnZU9yaWVudGF0aW9uKHR4LCB0eSArIDEpID09PSAnZXcnO1xuICAgICAgICAgIGNvbnN0IHNwYW5UaWxlcyA9IGJvdElzQnJpZGdlID8gMiA6IDE7XG4gICAgICAgICAgY29uc3QgcHggPSBseCAqIFRFWEVMX1BFUl9USUxFO1xuICAgICAgICAgIGNvbnN0IHB5ID0gbHkgKiBURVhFTF9QRVJfVElMRSAtIDI7XG4gICAgICAgICAgY29uc3QgZHcgPSBURVhFTF9QRVJfVElMRSArIDE7XG4gICAgICAgICAgY29uc3QgZGggPSBzcGFuVGlsZXMgKiBURVhFTF9QRVJfVElMRSArIDQ7XG5cbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTgsIDI4LCAwLjQyKSc7XG4gICAgICAgICAgY3R4LmZpbGxSZWN0KHB4ICsgMiwgcHkgKyA0LCBkdywgZGgpO1xuXG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHgudHJhbnNsYXRlKHB4ICsgZHcgKiAwLjUsIHB5ICsgZGggKiAwLjUpO1xuICAgICAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSAqIDAuNSk7XG4gICAgICAgICAgY3R4LmRyYXdJbWFnZShicmlkZ2VJbWcsIHNyY1gsIHNyY1ksIHNyY1csIHNyY0gsIC1kaCAqIDAuNSwgLWR3ICogMC41LCBkaCwgZHcpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0ZXgucmVmcmVzaCgpO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnbGV2ZWx1cCcgfCAncGF1c2VkJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCB0eXBlIEVuZW15S2luZCA9ICdzbGltZScgfCAnZ29ibGluJyB8ICdiYXQnIHwgJ3NrZWxldG9uJyB8ICdjYXN0ZXInIHwgJ3dhdGVyX3NwaXJpdCcgfCAnYm9zcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZU9wdGlvbiB7XG4gIGlkOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgdGFnOiBzdHJpbmc7XG4gIGljb246IHN0cmluZztcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbiAgbWF4TGV2ZWw6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTdGF0cyB7XG4gIGhwOiBudW1iZXI7XG4gIG1heEhwOiBudW1iZXI7XG4gIG1vdmVTcGVlZDogbnVtYmVyO1xuICBhdHRhY2tNdWx0OiBudW1iZXI7XG4gIGF0dGFja1NwZWVkTXVsdDogbnVtYmVyO1xuICBhcmVhTXVsdDogbnVtYmVyO1xuICBwaWNrdXBSYW5nZTogbnVtYmVyO1xuICBleHRyYVByb2plY3RpbGVzOiBudW1iZXI7XG4gIGdyZWVkTXVsdDogbnVtYmVyO1xuICAvLyBXZWFwb24gbGV2ZWxzICgwID0gbG9ja2VkLCAxKyA9IHVubG9ja2VkKVxuICBjcm9zc2Jvd0xldmVsOiBudW1iZXI7XG4gIGF4ZUxldmVsOiBudW1iZXI7XG4gIGZpcmViYWxsTGV2ZWw6IG51bWJlcjtcbiAgcHVsc2VMZXZlbDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZFNuYXBzaG90IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICB4cDogbnVtYmVyO1xuICB4cFRvTmV4dDogbnVtYmVyO1xuICBsZXZlbDogbnVtYmVyO1xuICB3YXZlOiBudW1iZXI7XG4gIHdhdmVUaW1lTGVmdDogbnVtYmVyO1xuICBraWxsczogbnVtYmVyO1xuICBnb2xkOiBudW1iZXI7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBpc05ld1JlY29yZDogYm9vbGVhbjtcbiAgb25Sb2FkOiBib29sZWFuO1xuICBib3NzOiB7IG5hbWU6IHN0cmluZzsgaHA6IG51bWJlcjsgbWF4SHA6IG51bWJlciB9IHwgbnVsbDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46IEdhbWVTY3JlZW47XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgICB3YXZlOiBudW1iZXI7XG4gICAgbGV2ZWw6IG51bWJlcjtcbiAgICBraWxsczogbnVtYmVyO1xuICAgIGdvbGQ6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIGhwOiBudW1iZXI7XG4gICAgbWF4SHA6IG51bWJlcjtcbiAgICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgICB0ZXJyYWluOiAnbGFuZCcgfCAncm9hZCcgfCAnd2F0ZXInIHwgJ2JyaWRnZSc7XG4gICAgb25Sb2FkQm9vc3Q6IGJvb2xlYW47XG4gICAgZW5lbWllc0NvdW50OiBudW1iZXI7XG4gICAgd2F0ZXJTcGlyaXRzQ291bnQ6IG51bWJlcjtcbiAgICBjYXN0ZXJzQ291bnQ6IG51bWJlcjtcbiAgICBlbmVteVByb2plY3RpbGVzQ291bnQ6IG51bWJlcjtcbiAgICBib3NzQWN0aXZlOiBib29sZWFuO1xuICB9O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgICAgICAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gICAgICAgIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIG9uQXV0b1NhdmU/KFxuICAgICAgICAgIGNiOiAocmVhc29uOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdm9pZCxcbiAgICAgICAgICBvcHRzPzogeyBpbnRlcnZhbE1zPzogbnVtYmVyOyBrZXk/OiBzdHJpbmcgfSxcbiAgICAgICAgKTogKCkgPT4gdm9pZDtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scyhjb250cm9sczogdW5rbm93bik6IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb2RleEVudHJ5IHtcbiAgaWQ6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICB0YWc6IHN0cmluZztcbiAgZGVzY3JpcHRpb246IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfUE9PTDogVXBncmFkZU9wdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdhdHRhY2tfdXAnLFxuICAgIG5hbWU6ICdcdTVGM0FcdTUyOUJcdTUyNTFcdTUyMDMnLFxuICAgIHRhZzogJ1x1NjUzQlx1NTFGQicsXG4gICAgaWNvbjogJ1x1NjUzQicsXG4gICAgZGVzY3JpcHRpb246ICdcdTUxNjhcdTZCNjZcdTU2NjhcdTRGMjRcdTVCQjMgKzI1JScsXG4gICAgbWF4TGV2ZWw6IDgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NwZWVkX3VwJyxcbiAgICBuYW1lOiAnXHU3NUJFXHU5OENFXHU2MjE4XHU5Nzc0JyxcbiAgICB0YWc6ICdcdTc5RkJcdTkwMUYnLFxuICAgIGljb246ICdcdTkwMUYnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU3OUZCXHU1MkE4XHU5MDFGXHU1RUE2ICsxNSUnLFxuICAgIG1heExldmVsOiA2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhcmVhX3VwJyxcbiAgICBuYW1lOiAnXHU2NkI0XHU1MUZCXHU2NjFGXHU4MjkyJyxcbiAgICB0YWc6ICdcdTgzMDNcdTU2RjQnLFxuICAgIGljb246ICdcdTU3REYnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU2NTNCXHU1MUZCXHU0RTBFXHU3MjA2XHU3MEI4XHU4MzAzXHU1NkY0ICsyMiUnLFxuICAgIG1heExldmVsOiA2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYXN0ZV91cCcsXG4gICAgbmFtZTogJ1x1OTVFQVx1NzUzNVx1OEZERVx1NTFGQicsXG4gICAgdGFnOiAnXHU2NTNCXHU5MDFGJyxcbiAgICBpY29uOiAnXHU3NUJFJyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NTE2OFx1NkI2Nlx1NTY2OFx1NjUzQlx1OTAxRiArMTYlJyxcbiAgICBtYXhMZXZlbDogNixcbiAgfSxcbiAge1xuICAgIGlkOiAnbXVsdGlzaG90JyxcbiAgICBuYW1lOiAnXHU1OTFBXHU5MUNEXHU5RjUwXHU1QzA0JyxcbiAgICB0YWc6ICdcdTVGMzlcdTVFNTUnLFxuICAgIGljb246ICdcdTc3RTInLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU4RkRFXHU1RjI5XHU0RTBFXHU3MDZCXHU3NDAzXHU1RjM5XHU5MDUzICsxJyxcbiAgICBtYXhMZXZlbDogNCxcbiAgfSxcbiAge1xuICAgIGlkOiAndml0YWxpdHknLFxuICAgIG5hbWU6ICdcdTc1MUZcdTU0N0RcdTcyMzFcdTVGQzMnLFxuICAgIHRhZzogJ1x1NzUxRlx1NTQ3RCcsXG4gICAgaWNvbjogJ1x1NTQ3RCcsXG4gICAgZGVzY3JpcHRpb246ICdcdTc1MUZcdTU0N0RcdTRFMEFcdTk2NTAgKzI1IFx1NUU3Nlx1NTZERVx1ODg0MCA0NScsXG4gICAgbWF4TGV2ZWw6IDk5LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWduZXQnLFxuICAgIG5hbWU6ICdcdTc4QzFcdTk0QzFcdTYyRkVcdTUzRDYnLFxuICAgIHRhZzogJ1x1NjJGRVx1NTNENicsXG4gICAgaWNvbjogJ1x1NzhDMScsXG4gICAgZGVzY3JpcHRpb246ICdcdTVCOURcdTc3RjNcdTRFMEVcdTkxRDFcdTVFMDFcdTU0MzhcdTk2NDQgKzQ1JScsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dlYXBvbl9heGUnLFxuICAgIG5hbWU6ICdcdTU2REVcdTY1Q0JcdTk4REVcdTY1QTcnLFxuICAgIHRhZzogJ1x1NkI2Nlx1NTY2OCcsXG4gICAgaWNvbjogJ1x1NjVBNycsXG4gICAgZGVzY3JpcHRpb246ICdcdTYyOTVcdTYzQjdcdTdBN0ZcdTkwMEZcdTlCNTRcdTcyNjlcdTc2ODRcdTY1Q0JcdThGNkNcdTYyMThcdTY1QTcnLFxuICAgIG1heExldmVsOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd3ZWFwb25fZmlyZScsXG4gICAgbmFtZTogJ1x1NzBDOFx1NzEzMFx1NzA2Qlx1NzQwMycsXG4gICAgdGFnOiAnXHU2QjY2XHU1NjY4JyxcbiAgICBpY29uOiAnXHU3MDZCJyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1NTNEMVx1NUMwNFx1NTQ3RFx1NEUyRFx1NzIwNlx1ODhDMlx1NzY4NFx1ODMwM1x1NTZGNFx1NzA2Qlx1NzQwMycsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dlYXBvbl9wdWxzZScsXG4gICAgbmFtZTogJ1x1Nzk1RVx1NTcyM1x1NjJBNFx1NzZGRScsXG4gICAgdGFnOiAnXHU2QjY2XHU1NjY4JyxcbiAgICBpY29uOiAnXHU1MTQ5JyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1OTFDQVx1NjUzRVx1NzNBRlx1NUY2Mlx1NTE0OVx1NkNFMlx1OTcwN1x1OTAwMFx1NUU3Nlx1NzA3Q1x1NEYyNCcsXG4gICAgbWF4TGV2ZWw6IDUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dyZWVkJyxcbiAgICBuYW1lOiAnXHU5RUM0XHU5MUQxXHU2M0EwXHU1OTNBJyxcbiAgICB0YWc6ICdcdTY1MzZcdTc2Q0EnLFxuICAgIGljb246ICdcdTkxRDEnLFxuICAgIGRlc2NyaXB0aW9uOiAnXHU5MUQxXHU1RTAxXHU0RTBFXHU1MjA2XHU2NTcwXHU4M0I3XHU1M0Q2ICsyNSUnLFxuICAgIG1heExldmVsOiA1LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNLSUxMX0NPREVYOiBDb2RleEVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ3dlYXBvbl9jcm9zc2JvdycsXG4gICAgbmFtZTogJ1x1NTk2NVx1NjcyRlx1OEZERVx1NUYyOScsXG4gICAgdGFnOiAnXHU1MjFEXHU1OUNCJyxcbiAgICBkZXNjcmlwdGlvbjogJ1x1ODFFQVx1NTJBOFx1OTUwMVx1NUI5QVx1NjcwMFx1OEZEMVx1OUI1NFx1NzI2OVx1OEZERVx1N0VFRFx1NUMwNFx1NTFGQicsXG4gIH0sXG4gIC4uLlVQR1JBREVfUE9PTC5tYXAoKHUpID0+ICh7XG4gICAgaWQ6IHUuaWQsXG4gICAgbmFtZTogdS5uYW1lLFxuICAgIHRhZzogdS50YWcsXG4gICAgZGVzY3JpcHRpb246IHUuZGVzY3JpcHRpb24sXG4gIH0pKSxcbl07XG5cbiIsICIvLyBVbmlmaWVkIDE2eDE2IHJldHJvIHBpeGVsLWFydCBTVkcgaWNvbiBsaWJyYXJ5XG4vLyBIYXJkLWVkZ2VkIHBpeGVscywgYm9sZCBjb2xvciBibG9ja3MsIGNyaXNwICMxMTBjMTggZGFyayBvdXRsaW5lc1xuXG5leHBvcnQgaW50ZXJmYWNlIFNraWxsVmlzdWFsIHtcbiAgYWNjZW50OiBzdHJpbmc7XG4gIHN2Zzogc3RyaW5nO1xufVxuXG5jb25zdCBPVVRMSU5FID0gJyMxMTBjMTgnO1xuXG5mdW5jdGlvbiBjb21waWxlUGl4ZWxHcmlkKGdyaWQ6IHJlYWRvbmx5IHN0cmluZ1tdLCBwYWxldHRlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+KTogc3RyaW5nIHtcbiAgY29uc3QgcmVjdHM6IHN0cmluZ1tdID0gW107XG4gIGZvciAobGV0IHkgPSAwOyB5IDwgZ3JpZC5sZW5ndGg7IHkrKykge1xuICAgIGNvbnN0IHJvdyA9IGdyaWRbeV07XG4gICAgbGV0IHggPSAwO1xuICAgIHdoaWxlICh4IDwgcm93Lmxlbmd0aCkge1xuICAgICAgY29uc3QgY2ggPSByb3dbeF07XG4gICAgICBpZiAoY2ggPT09ICcuJyB8fCBjaCA9PT0gJyAnKSB7XG4gICAgICAgIHgrKztcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBsZXQgcnVuID0gMTtcbiAgICAgIHdoaWxlICh4ICsgcnVuIDwgcm93Lmxlbmd0aCAmJiByb3dbeCArIHJ1bl0gPT09IGNoKSB7XG4gICAgICAgIHJ1bisrO1xuICAgICAgfVxuICAgICAgY29uc3QgZmlsbCA9IGNoID09PSAnaycgPyBPVVRMSU5FIDogcGFsZXR0ZVtjaF07XG4gICAgICBpZiAoZmlsbCkge1xuICAgICAgICByZWN0cy5wdXNoKGA8cmVjdCB4PVwiJHt4fVwiIHk9XCIke3l9XCIgd2lkdGg9XCIke3J1bn1cIiBoZWlnaHQ9XCIxXCIgZmlsbD1cIiR7ZmlsbH1cIi8+YCk7XG4gICAgICB9XG4gICAgICB4ICs9IHJ1bjtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGA8c3ZnIHZpZXdCb3g9XCIwIDAgMTYgMTZcIiBzaGFwZS1yZW5kZXJpbmc9XCJjcmlzcEVkZ2VzXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+JHtyZWN0cy5qb2luKCcnKX08L3N2Zz5gO1xufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBTa2lsbCAmIFVwZ3JhZGUgSWNvbnMgKDE2eDE2IHBpeGVsIGFydCB3aXRoIGRhcmsgb3V0bGluZXMpXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8vIFx1OEZEMVx1NjIxOFx1NTI1MSAoTWVsZWUgU3dvcmQgLT4gYXR0YWNrX3VwKVxuY29uc3QgSUNPTl9TV09SRCA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi4uLi5ra2trLicsXG4gICAgJy4uLi4uLi4uLi5rd3d3ay4nLFxuICAgICcuLi4uLi4uLi5rd3dzc2suJyxcbiAgICAnLi4uLi4uLi5rd3dzc2RrLicsXG4gICAgJy4uLi4uLi5rd3dzc2RrLi4nLFxuICAgICcuLi4uLi5rd3dzc2RrLi4uJyxcbiAgICAnLi4uLi5rd3dzc2RrLi4uLicsXG4gICAgJy4ua2trd3dzc2RrLi4uLi4nLFxuICAgICcua2dnZ3dzc2RrLi4uLi4uJyxcbiAgICAnLi5rZ2dnc2RrLi4uLi4uLicsXG4gICAgJy4uLmtnZ2drLi4uLi4uLi4nLFxuICAgICcuLmtycmtnZ2suLi4uLi4uJyxcbiAgICAnLmtycmsuLmtnZ2suLi4uLicsXG4gICAgJy5rZ2drLi4ua2suLi4uLi4nLFxuICAgICcua2dnay4uLi4uLi4uLi4uJyxcbiAgICAnLi5ray4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmZmZmZicsXG4gICAgczogJyNjOGQ2ZTgnLFxuICAgIGQ6ICcjNzY4OWE4JyxcbiAgICBnOiAnI2ZmZDI0YycsXG4gICAgcjogJyNiODRhMjcnLFxuICB9LFxuKTtcblxuLy8gXHU3MDZCXHU3NDAzIChGaXJlYmFsbCAtPiB3ZWFwb25fZmlyZSlcbmNvbnN0IElDT05fRklSRUJBTEwgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi5ray4uLi4uLi4nLFxuICAgICcuLi4uLi5rcnJrLi4uLi4uJyxcbiAgICAnLi4uLi5rcm9yay4uLi4uLicsXG4gICAgJy4uLi5rcm9vcmsuay4uLi4nLFxuICAgICcuLi5rcm9veXJra3JrLi4uJyxcbiAgICAnLi5rcm9veXlyb29yay4uLicsXG4gICAgJy4ua3JveXl5eW9vcmsuLi4nLFxuICAgICcua3JveXl3d3l5b3JrLi4uJyxcbiAgICAnLmtyb3l3d3d3eXlyay4uLicsXG4gICAgJy5rcm95d3d3d3l5cmsuLi4nLFxuICAgICcua3Jvb3l3d3l5b3JrLi4uJyxcbiAgICAnLi5rcm9veXl5b29yay4uLicsXG4gICAgJy4ua3Jyb29vb29ycmsuLi4nLFxuICAgICcuLi5rcnJycnJycmsuLi4uJyxcbiAgICAnLi4uLmtra2tra2suLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgcjogJyNlNjM5MjYnLFxuICAgIG86ICcjZmY3YjI0JyxcbiAgICB5OiAnI2ZmZDk0MicsXG4gICAgdzogJyNmZmY5Y2MnLFxuICB9LFxuKTtcblxuLy8gXHU5NUVBXHU3NTM1XHU5NEZFIChDaGFpbiBMaWdodG5pbmcgLT4gaGFzdGVfdXApXG5jb25zdCBJQ09OX0xJR0hUTklORyA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi5ra2tray4uLicsXG4gICAgJy4uLi4uLi5rd3d3d2suLi4nLFxuICAgICcuLi4uLi5rd3d5eXlrLi4uJyxcbiAgICAnLi4uLi5rd3d5eXlrLi4uLicsXG4gICAgJy4uLi5rd3d5eXlrLi4uLi4nLFxuICAgICcuLi5rd3d5eXlrLi4uLi4uJyxcbiAgICAnLi5rd3d5eXl5a2tray4uLicsXG4gICAgJy4ua3d3d3d3d3l5eWsuLi4nLFxuICAgICcuLmtra2trd3d5eWsuLi4uJyxcbiAgICAnLi4uLi4ua3d3eWsuLi4uLicsXG4gICAgJy4uLi4ua3d3eWsuLi4uLi4nLFxuICAgICcuLi4ua3d3eWsuLi4uLi4uJyxcbiAgICAnLi4ua3d3eWsuLi4uLi4uLicsXG4gICAgJy4uLmt6eWsuLi4uLi4uLi4nLFxuICAgICcuLi5ra2suLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmZmJlMCcsXG4gICAgeTogJyNmZmQyNGMnLFxuICAgIHo6ICcjZmY5NjFmJyxcbiAgfSxcbik7XG5cbi8vIFx1NjJBNFx1NzZGRSAoU2hpZWxkIC0+IHdlYXBvbl9wdWxzZSlcbmNvbnN0IElDT05fU0hJRUxEID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4ua2tra2tra2suLi4uJyxcbiAgICAnLi5ra2dnZ2dnZ2dna2suLicsXG4gICAgJy5rZ2djY3d3d3djY2dnay4nLFxuICAgICcua2djY2N3d3d3Y2NjZ2suJyxcbiAgICAnLmtnY2NiYmJiYmJjY2drLicsXG4gICAgJy5rZ2NiYmJ3d2JiYmNnay4nLFxuICAgICcua2djYmJ3d3d3YmJjZ2suJyxcbiAgICAnLmtnY2JiYnd3YmJiY2drLicsXG4gICAgJy4ua2djYmJ3d2JiY2drLi4nLFxuICAgICcuLmtnY2JiYmJiYmNnay4uJyxcbiAgICAnLi4ua2djYmJiYmNnay4uLicsXG4gICAgJy4uLmtnZ2NiYmdnay4uLi4nLFxuICAgICcuLi4ua2dnYmJnay4uLi4uJyxcbiAgICAnLi4uLi5rZ2dnay4uLi4uLicsXG4gICAgJy4uLi4uLmtray4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIGc6ICcjZmZkMjRjJyxcbiAgICBjOiAnIzVlZjVmZicsXG4gICAgYjogJyMyMzgyYjgnLFxuICAgIHc6ICcjZmZmZmZmJyxcbiAgfSxcbik7XG5cbi8vIFx1NzlGQlx1OTAxRlx1OTc3NCAoU3BlZWQgQm9vdHMgLT4gc3BlZWRfdXApXG5jb25zdCBJQ09OX0JPT1RTID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLmtra2trLi4uLi4uJyxcbiAgICAnLi4uLmtsbGxsbGsuLi4uLicsXG4gICAgJy5ray5rbGJiYmxrLi4uLi4nLFxuICAgICdrd3dra2xiYmJsay4uLi4uJyxcbiAgICAna2Njd2trbGJibGsuLi4uLicsXG4gICAgJy5rY2N3a2tsYmxrLi4uLi4nLFxuICAgICcuLmtjY3drbGxsay4uLi4uJyxcbiAgICAnLi4ua2tra2xiYmtray4uLicsXG4gICAgJy4uLi5rbGxiYmJibGxrLi4nLFxuICAgICcuLi4ua2xiYmJiYmJibGsuJyxcbiAgICAnLi4uLmtsYmJiYmJiYmxrLicsXG4gICAgJy4uLmtkZGRkZGRkZGRkay4nLFxuICAgICcuLi5rZGRkZGRkZGRkZGsuJyxcbiAgICAnLi4uLmtra2tra2tra2suLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmZmZmJyxcbiAgICBjOiAnIzRkZWVlYScsXG4gICAgbDogJyNlMDkxNDUnLFxuICAgIGI6ICcjYTg1YTI0JyxcbiAgICBkOiAnIzRmMmMxNicsXG4gIH0sXG4pO1xuXG4vLyBcdTc4QzFcdTk0QzFcdTYyRkVcdTUzRDYgKE1hZ25ldCAtPiBtYWduZXQpXG5jb25zdCBJQ09OX01BR05FVCA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uay4uay4uLi4uLicsXG4gICAgJy4uLi4ua3lra3lrLi4uLi4nLFxuICAgICcuLmtra2suLi4ua2tray4uJyxcbiAgICAnLmt3d3drLi4uLmt3d3drLicsXG4gICAgJy5rc3Nzay4uLi5rc3Nzay4nLFxuICAgICcua3JycmsuLi4ua2JiYmsuJyxcbiAgICAnLmtycnJrLi4uLmtiYmJrLicsXG4gICAgJy5rcnJyay4uLi5rYmJiay4nLFxuICAgICcua3JycmsuLi4ua2JiYmsuJyxcbiAgICAnLmtycnJrLi4uLmtiYmJrLicsXG4gICAgJy4ua3Jya2tra2trYmJrLi4nLFxuICAgICcuLmtycnJwcHBwYmJiay4uJyxcbiAgICAnLi4ua3JycHBwcGJiay4uLicsXG4gICAgJy4uLi5ra2tra2tray4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB5OiAnI2ZmZDI0YycsXG4gICAgdzogJyNmZmZmZmYnLFxuICAgIHM6ICcjYjhjNGQ5JyxcbiAgICByOiAnI2ZmNDI1NScsXG4gICAgYjogJyMzYjllZmYnLFxuICAgIHA6ICcjOGM1MmZmJyxcbiAgfSxcbik7XG5cbi8vIFx1NzUxRlx1NTQ3RFx1NzIzMVx1NUZDMyAoSGVhbHRoIEhlYXJ0IC0+IHZpdGFsaXR5ICYgaHVkX2hlYXJ0KVxuY29uc3QgSUNPTl9IRUFSVCA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4ua2tray4uLi5ra2trLi4nLFxuICAgICcua3JycnJrLi5rcnJycmsuJyxcbiAgICAna3J3d3JycmtrcmRkcnJyaycsXG4gICAgJ2tyd3dycnJycnJycmRycmsnLFxuICAgICdrcndycnJycnJycmRkcnJrJyxcbiAgICAna3JycnJycnJycnJkZHJyaycsXG4gICAgJ2tycnJycnJycnJkZGRycmsnLFxuICAgICcua3JycnJycnJyZGRkZGsuJyxcbiAgICAnLi5rcnJycnJyZGRkZGsuLicsXG4gICAgJy4uLmtycnJyZGRkZGsuLi4nLFxuICAgICcuLi4ua3JyZGRkZGsuLi4uJyxcbiAgICAnLi4uLi5rcmRkZGsuLi4uLicsXG4gICAgJy4uLi4uLmtkZGsuLi4uLi4nLFxuICAgICcuLi4uLi4ua2suLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmYzJjYycsXG4gICAgcjogJyNmZjM4NTknLFxuICAgIGQ6ICcjYmQxMzM0JyxcbiAgfSxcbik7XG5cbi8vIFx1NjZCNFx1NTFGQlx1NjYxRiAoQ3JpdCBTdGFyIC0+IGFyZWFfdXApXG5jb25zdCBJQ09OX0NSSVRfU1RBUiA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLmtrLi4uLi4uLicsXG4gICAgJy4uLi4uLmtwcGsuLi4uLi4nLFxuICAgICcuLmtrLi5rcHlrLi5ray4uJyxcbiAgICAnLmtwcGsua3l5ay5rcHBrLicsXG4gICAgJy4ua3B5a2t5eWtreXBrLi4nLFxuICAgICcuLi5rcHl5eXl5eXBrLi4uJyxcbiAgICAnLmtra3B5d3d3d3lwa2trLicsXG4gICAgJ2twcHl5d3d3d3d3eXlwcGsnLFxuICAgICcua2trcHl3d3d3eXBra2suJyxcbiAgICAnLi4ua3B5eXl5eXlway4uLicsXG4gICAgJy4ua3B5a2t5eWtreXBrLi4nLFxuICAgICcua3Bway5reXlrLmtwcGsuJyxcbiAgICAnLi5ray4ua3B5ay4ua2suLicsXG4gICAgJy4uLi4uLmtwcGsuLi4uLi4nLFxuICAgICcuLi4uLi4ua2suLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICBwOiAnI2M1N2JmZicsXG4gICAgeTogJyNmZmQyNGMnLFxuICAgIHc6ICcjZmZmZmZmJyxcbiAgfSxcbik7XG5cbi8vIFx1NTkxQVx1OTFDRFx1N0JBRFx1NzdFMiAoTXVsdGlzaG90IC0+IG11bHRpc2hvdClcbmNvbnN0IElDT05fTVVMVElTSE9UID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4ua2trLi4uJyxcbiAgICAnLi4uLi4uLi4ua3d3Y2suLicsXG4gICAgJy4uLi5ra2tra2t3d2Njay4nLFxuICAgICcuLi5rY2NjY2NjY2Njd2suJyxcbiAgICAnLi4uLmtra2tra3d3Y2NrLicsXG4gICAgJy4uLi4uLi4uLi4ua2trLi4nLFxuICAgICcuLi4uLi4uLi4uLmtray4uJyxcbiAgICAnLi4uLi4uLi4uLmt3d2drLicsXG4gICAgJy5ra2tra2tra2trd3dnZ2snLFxuICAgICdrZ2dnZ2dnZ2dnZ2dnZ3drJyxcbiAgICAnLmtra2tra2tra2t3d2dnaycsXG4gICAgJy4uLi4uLi4uLi4ua2trLi4nLFxuICAgICcuLi4ua2tra2trd3djY2suJyxcbiAgICAnLi4ua2NjY2NjY2NjY3drLicsXG4gICAgJy4uLi5ra2tra2t3d2Njay4nLFxuICAgICcuLi4uLi4uLi4ua2trLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmZmZmJyxcbiAgICBnOiAnIzU4ZTI2NycsXG4gICAgYzogJyM0ZGVlZWEnLFxuICB9LFxuKTtcblxuLy8gXHU1NkRFXHU2NUNCXHU5OERFXHU2NUE3IChTcGlubmluZyBBeGUgLT4gd2VhcG9uX2F4ZSlcbmNvbnN0IElDT05fQVhFID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi5ra2trLi4uLi4uJyxcbiAgICAnLi5ra2sua2dnay5ra2suLicsXG4gICAgJy5rd3dza2tiYmtrc3d3ay4nLFxuICAgICdrd3dzc3NrYmJrc3Nzd3drJyxcbiAgICAna3d3c3Nza2Jia3Nzc3d3aycsXG4gICAgJ2t3d3Nzc2tiYmtzc3N3d2snLFxuICAgICdrd3dkZGRrYmJrZGRkd3drJyxcbiAgICAnLmtkZGRra2Jia2tkZGRrLicsXG4gICAgJy4ua2trLmtiYmsua2trLi4nLFxuICAgICcuLi4uLi5rYmJrLi4uLi4uJyxcbiAgICAnLi4uLi4ua2Jiay4uLi4uLicsXG4gICAgJy4uLi4uLmtiYmsuLi4uLi4nLFxuICAgICcuLi4uLi5rYmJrLi4uLi4uJyxcbiAgICAnLi4uLi5rZ2dnZ2suLi4uLicsXG4gICAgJy4uLi4uLmtra2suLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmZmZmJyxcbiAgICBzOiAnI2M4ZDZlOCcsXG4gICAgZDogJyM3Njg5YTgnLFxuICAgIGI6ICcjYTg1YTI0JyxcbiAgICBnOiAnI2ZmZDI0YycsXG4gIH0sXG4pO1xuXG4vLyBcdTkxRDFcdTVFMDEgKEdvbGQgQ29pbiAtPiBncmVlZCAmIGh1ZF9nb2xkKVxuY29uc3QgSUNPTl9DT0lOID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLmtra2tra2trLi4uLicsXG4gICAgJy4ua2tnZ2dnZ2dnZ2trLi4nLFxuICAgICcua2dneXl3d3d3eXlnZ2suJyxcbiAgICAnLmtneXl3d2dneXlnZ29rLicsXG4gICAgJ2tnZ3l3Z2d5eWdneXlvb2snLFxuICAgICdrZ2d3Z2d5eWdneXlvb29rJyxcbiAgICAna2dnZ2d5eWdneXlvb29vaycsXG4gICAgJ2tnZ2d5eWdneXlvb29vb2snLFxuICAgICdrZ2d5eWdneXlvb29vb29rJyxcbiAgICAnLmtnZ2d5eW9vb29vb29rLicsXG4gICAgJy5rZ2dvb29vb29vb29vay4nLFxuICAgICcuLmtrb29vb29vb29ray4uJyxcbiAgICAnLi4uLmtra2tra2trLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmOWNjJyxcbiAgICB5OiAnI2ZmZTQ1ZScsXG4gICAgZzogJyNmZmQyNGMnLFxuICAgIG86ICcjZDk4YTE2JyxcbiAgfSxcbik7XG5cbi8vIFx1NTk2NVx1NjcyRlx1OEZERVx1NUYyOSAoQ3Jvc3Nib3cgLT4gYmFzZSB3ZWFwb24gaW4gQ29kZXgpXG5jb25zdCBJQ09OX0NST1NTQk9XID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi5ra2suLi4uJyxcbiAgICAnLi4uLi4uLi5rZ2drLi4uLicsXG4gICAgJy4uLi4uLi5rZ2drLmtrLi4nLFxuICAgICcuLi4uLi5rZ2drLmtjY2suJyxcbiAgICAnLi4uLi5rZ2drLmt3d2NjaycsXG4gICAgJy4uLi5rZ2drLmtjY2trLi4nLFxuICAgICcuLmtrYmdna2tjY2suLi4uJyxcbiAgICAnLmtiYmJnZ2Nja2suLi4uLicsXG4gICAgJy5rYmJiYmJnZ2suLi4uLi4nLFxuICAgICcuLmtrYmJiZ2dnay4uLi4uJyxcbiAgICAnLi4uLmtiYmtnZ2drLi4uLicsXG4gICAgJy4uLmtiYmsuLmtnZ2suLi4nLFxuICAgICcuLmtiYmsuLi4ua2trLi4uJyxcbiAgICAnLi5ra2suLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIGc6ICcjZmZkMjRjJyxcbiAgICBiOiAnI2E4NWEyNCcsXG4gICAgYzogJyM0ZGVlZWEnLFxuICAgIHc6ICcjZmZmZmZmJyxcbiAgfSxcbik7XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIEhVRCAmIFVJIEFjdGlvbiBJY29ucyAoMTZ4MTYgcGl4ZWwgYXJ0IHdpdGggZGFyayBvdXRsaW5lcylcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLy8gXHU2Q0UyXHU2QjIxXHU2NUQ3XHU1RTFDIChXYXZlIEZsYWcpXG5jb25zdCBJQ09OX0ZMQUcgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4ua2trLi4uLi4uLi4uLi4nLFxuICAgICcuLmtnay4uLi4uLi4uLi4uJyxcbiAgICAnLi5rc2tra2trLi4uLi4uLicsXG4gICAgJy4ua3NycnJycmtray4uLi4nLFxuICAgICcuLmtzcnd3cnJycnJray4uJyxcbiAgICAnLi5rc3JycnJycnJycnJrLicsXG4gICAgJy4ua3NycnJyZGRkZHJyay4nLFxuICAgICcuLmtzcnJkZGRkZGRyay4uJyxcbiAgICAnLi5rc3JkZGRkZGtray4uLicsXG4gICAgJy4ua3Nka2tra2suLi4uLi4nLFxuICAgICcuLmtzay4uLi4uLi4uLi4uJyxcbiAgICAnLi5rc2suLi4uLi4uLi4uLicsXG4gICAgJy4ua3NrLi4uLi4uLi4uLi4nLFxuICAgICcua3Nzc2suLi4uLi4uLi4uJyxcbiAgICAnLmtra2trLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgZzogJyNmZmQyNGMnLFxuICAgIHM6ICcjYzhkNmU4JyxcbiAgICB3OiAnI2ZmZTA4MicsXG4gICAgcjogJyNmZjlkM2InLFxuICAgIGQ6ICcjZTA0ODI2JyxcbiAgfSxcbik7XG5cbi8vIFx1N0I0OVx1N0VBN1x1NjYxRlx1NjYxRiAoTGV2ZWwgU3RhcilcbmNvbnN0IElDT05fU1RBUiA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLmtrLi4uLi4uLicsXG4gICAgJy4uLi4uLmt5eWsuLi4uLi4nLFxuICAgICcuLi4uLi5rd3drLi4uLi4uJyxcbiAgICAnLi4uLi5rd3d5eWsuLi4uLicsXG4gICAgJy5ra2tra3d3eXlra2tray4nLFxuICAgICdrd3d3d3l5eXl5eXl5eW9rJyxcbiAgICAnLmt5eXl5eXl5eXl5eW9rLicsXG4gICAgJy4ua3l5eXl5eXl5eW9rLi4nLFxuICAgICcuLi5reXl5eXl5eW9rLi4uJyxcbiAgICAnLi4ua3l5eXl5eXlvay4uLicsXG4gICAgJy4ua3l5eXlva3l5eW9rLi4nLFxuICAgICcuLmt5eXlrLi5reXlvay4uJyxcbiAgICAnLmt5eXlrLi4uLmt5eW9rLicsXG4gICAgJy5ra2trLi4uLi4ua2tray4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmZmJlMCcsXG4gICAgeTogJyNmZmQyNGMnLFxuICAgIG86ICcjZTA4OTE2JyxcbiAgfSxcbik7XG5cbi8vIFx1NTIwNlx1NjU3MFx1NTk1Nlx1Njc2RiAoU2NvcmUgVHJvcGh5KVxuY29uc3QgSUNPTl9UUk9QSFkgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi5ra2tra2tra2trLi4uJyxcbiAgICAnLmtrZ2d3d3d3eXlnZ2trLicsXG4gICAgJ2tna2dnd3d5eXl5Z2drZ2snLFxuICAgICdrZ2tnZ3d5eXl5b2dna2drJyxcbiAgICAna2drZ2d5eXl5b29nZ2tnaycsXG4gICAgJy5ra2dnZ3l5b29nZ2dray4nLFxuICAgICcuLi5rZ2d5b29nZ2suLi4uJyxcbiAgICAnLi4uLmtnZ29vZ2drLi4uLicsXG4gICAgJy4uLi4ua2dnb2drLi4uLi4nLFxuICAgICcuLi4uLi5rZ2drLi4uLi4uJyxcbiAgICAnLi4uLi5rZ2dnZ2suLi4uLicsXG4gICAgJy4uLmtrZ2dnZ2dna2suLi4nLFxuICAgICcuLi5rZ29vb29vb2drLi4uJyxcbiAgICAnLi4ua2tra2tra2tray4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgdzogJyNmZmZiZTAnLFxuICAgIHk6ICcjZmZlNDVlJyxcbiAgICBnOiAnI2ZmZDI0YycsXG4gICAgbzogJyNjOTc4MTAnLFxuICB9LFxuKTtcblxuLy8gXHU1MUZCXHU2NzQwXHU5QUI3XHU5QUM1IChLaWxscyBTa3VsbClcbmNvbnN0IElDT05fU0tVTEwgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi5ra2tra2tray4uLi4nLFxuICAgICcuLmtrd3d3d3d3d3dray4uJyxcbiAgICAnLmt3d3d3d3d3d3d3d3drLicsXG4gICAgJy5rd3d3c3Nzc3Nzd3d3ay4nLFxuICAgICdrd3d3d3d3d3d3d3d3d3drJyxcbiAgICAna3d3a2trd3d3d2tra3d3aycsXG4gICAgJ2t3d2tya3d3d3drcmt3d2snLFxuICAgICdrd3dra2t3d3d3a2trd3drJyxcbiAgICAna3d3d3d3d2trd3d3d3d3aycsXG4gICAgJy5rd3d3d3d3d3d3d3d3ay4nLFxuICAgICcuLmtrd3d3d3d3d3dray4uJyxcbiAgICAnLi4ua3Nzd2trd3Nzay4uLicsXG4gICAgJy4uLmtzc3dra3dzc2suLi4nLFxuICAgICcuLi5ra2tra2tra2trLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgdzogJyNmNmYzZWEnLFxuICAgIHM6ICcjYzRiZmQxJyxcbiAgICByOiAnI2ZmNGQ1YScsXG4gIH0sXG4pO1xuXG4vLyBcdTY3MDBcdTlBRDhcdTUyMDZcdTc2ODdcdTUxQTAgKEhpZ2ggU2NvcmUgQ3Jvd24pXG5jb25zdCBJQ09OX0NST1dOID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLmtrLi4uLi4uLicsXG4gICAgJy5ray4uLmtnZ2suLi5ray4nLFxuICAgICdrZ2drLi5rd3drLi5rZ2drJyxcbiAgICAna2dnay5rZ2d5eWsua2dnaycsXG4gICAgJ2tnZ3lra2dyeXlra3lnZ2snLFxuICAgICdrZ2d5eWdncnl5Z2d5Z2drJyxcbiAgICAna2dneXl5eXl5eXl5eWdnaycsXG4gICAgJ2tnZ3ljZ3lycnlnY3lnZ2snLFxuICAgICdrZ2d5eXl5eXl5eXl5Z2drJyxcbiAgICAnLmtnZ29vb29vb29vb2drLicsXG4gICAgJy5rZ2dnZ2dnZ2dnZ2dnay4nLFxuICAgICcua2tra2tra2tra2tra2suJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmYmUwJyxcbiAgICB5OiAnI2ZmZTQ1ZScsXG4gICAgZzogJyNmZmQyNGMnLFxuICAgIG86ICcjYzk3ODEwJyxcbiAgICByOiAnI2ZmNDI1NScsXG4gICAgYzogJyM0ZGVlZWEnLFxuICB9LFxuKTtcblxuLy8gXHU3RUNGXHU5QThDXHU1QjlEXHU3N0YzIChYUCBHZW0pXG5jb25zdCBJQ09OX0dFTSA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi5ra2tra2suLi4uLicsXG4gICAgJy4uLi5rd3djY2Njay4uLi4nLFxuICAgICcuLi5rd3d3Y2NjY2NrLi4uJyxcbiAgICAnLi5rd3djY2NjY2NjY2suLicsXG4gICAgJy5rd3djY3d3d3djY2Rkay4nLFxuICAgICcua2NjY2NjY2NjZGRkZGsuJyxcbiAgICAnLi5rY2NjY2NjZGRkZGsuLicsXG4gICAgJy4uLmtjY2NjZGRkZGsuLi4nLFxuICAgICcuLi4ua2NjZGRkZGsuLi4uJyxcbiAgICAnLi4uLi5rY2RkZGsuLi4uLicsXG4gICAgJy4uLi4uLmtkZGsuLi4uLi4nLFxuICAgICcuLi4uLi4ua2suLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2UwZmZmZicsXG4gICAgYzogJyM0ZGVlZWEnLFxuICAgIGQ6ICcjMTg4OGI4JyxcbiAgfSxcbik7XG5cbi8vIFx1OTk5Nlx1OTg4Nlx1ODlEMlx1NzZENCAoQm9zcyBIb3JuZWQgRW1ibGVtKVxuY29uc3QgSUNPTl9CT1NTID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcua2suLi4uLi4uLi4ua2suJyxcbiAgICAna2dnay4uLi4uLi4ua2dnaycsXG4gICAgJ2tnZ2drLmtra2sua2dnZ2snLFxuICAgICcua2dna2tycnJya2tnZ2suJyxcbiAgICAnLi5rcnJycnJycnJycmsuLicsXG4gICAgJy4ua3JycnJycnJycnJrLi4nLFxuICAgICcua3Jycnl5a3J5eXJycmsuJyxcbiAgICAnLmtycnJ5eWtyeXlycnJrLicsXG4gICAgJy5rcnJycnJycnJycnJyay4nLFxuICAgICcuLmtycmRka2tkZHJyay4uJyxcbiAgICAnLi4ua2RkZGRkZGRkay4uLicsXG4gICAgJy4uLmtka2Rra2RrZGsuLi4nLFxuICAgICcuLi4ua2tra2tra2suLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIGc6ICcjZmZkMjRjJyxcbiAgICByOiAnI2ZmM2IzYicsXG4gICAgZDogJyM5OTE4MjInLFxuICAgIHk6ICcjZmZmMDY2JyxcbiAgfSxcbik7XG5cbi8vIFx1NjRBRFx1NjUzRS9cdTVGMDBcdTU5Q0JcdTYzMDlcdTk0QUUgKFBsYXkpXG5jb25zdCBJQ09OX1BMQVkgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi5ra2suLi4uLi4uLi4uJyxcbiAgICAnLi4ua2dna2suLi4uLi4uLicsXG4gICAgJy4uLmt3d2dna2suLi4uLi4nLFxuICAgICcuLi5rd3dnZ2dna2suLi4uJyxcbiAgICAnLi4ua3d3Z2dnZ2dna2suLicsXG4gICAgJy4uLmt3d2dnZ2dnZ2dnay4nLFxuICAgICcuLi5rd3dnZ2dnZ2dnZ2suJyxcbiAgICAnLi4ua2dnZ2dnZ2dna2suLicsXG4gICAgJy4uLmtnZ2dnZ2dray4uLi4nLFxuICAgICcuLi5rZ2dnZ2trLi4uLi4uJyxcbiAgICAnLi4ua2dna2suLi4uLi4uLicsXG4gICAgJy4uLmtray4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgdzogJyNmZmZmZmYnLFxuICAgIGc6ICcjNThlMjY3JyxcbiAgfSxcbik7XG5cbi8vIFx1NjY4Mlx1NTA1Q1x1NjMwOVx1OTRBRSAoUGF1c2UpXG5jb25zdCBJQ09OX1BBVVNFID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi5ra2tray4ua2tra2suLicsXG4gICAgJy4ua3d3d2suLmt3d3drLi4nLFxuICAgICcuLmt3eXlrLi5rd3l5ay4uJyxcbiAgICAnLi5rd3l5ay4ua3d5eWsuLicsXG4gICAgJy4ua3d5eWsuLmt3eXlrLi4nLFxuICAgICcuLmt3eXlrLi5rd3l5ay4uJyxcbiAgICAnLi5rd3l5ay4ua3d5eWsuLicsXG4gICAgJy4ua3d5eWsuLmt3eXlrLi4nLFxuICAgICcuLmt3eXlrLi5rd3l5ay4uJyxcbiAgICAnLi5rb3l5ay4ua295eWsuLicsXG4gICAgJy4ua295eWsuLmtveXlrLi4nLFxuICAgICcuLmtra2trLi5ra2tray4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmYmUwJyxcbiAgICB5OiAnI2ZmZDI0YycsXG4gICAgbzogJyNlMDg5MTYnLFxuICB9LFxuKTtcblxuLy8gXHU1NkZFXHU5Mjc0XHU0RTY2XHU2NzJDIChDb2RleCBCb29rKVxuY29uc3QgSUNPTl9DT0RFWCA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4ua2tra2tra2tra2suLi4nLFxuICAgICcua3BwYmJiYmJiYmJway4uJyxcbiAgICAnLmtwcGJiZ2dnZ2JicGsuLicsXG4gICAgJy5rcHBiYmd3d2diYnBrLi4nLFxuICAgICcua3BwYmJnZ2dnYmJway4uJyxcbiAgICAnLmtwcGJiYmJiYmJicGsuLicsXG4gICAgJy5rcHBiYmJiYmJiYnBrLi4nLFxuICAgICcua3BwYmJiYmJiYmJway4uJyxcbiAgICAnLmtwcGJiYmJiYmJicGsuLicsXG4gICAgJy5rcHBiYmJiYmJiYnBrLi4nLFxuICAgICcua3Bwd3d3d3d3d3dway4uJyxcbiAgICAnLmtwcHd3d3d3d3d3cGsuLicsXG4gICAgJy4ua2tra2tra2tra2suLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICBwOiAnIzU2Mzk4MCcsXG4gICAgYjogJyM4YzUyZmYnLFxuICAgIGc6ICcjZmZkMjRjJyxcbiAgICB3OiAnI2Y2ZjNlYScsXG4gIH0sXG4pO1xuXG4vLyBcdTkxQ0RcdTVGMDBcdTVGQUFcdTczQUZcdTdCQURcdTU5MzQgKFJlc3RhcnQpXG5jb25zdCBJQ09OX1JFU1RBUlQgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4ua2tra2trLi4uLi4uJyxcbiAgICAnLi5ra2NjY2NjY2trLi4uLicsXG4gICAgJy5rY2N3d2NjY2NrY2suLi4nLFxuICAgICcua2N3a2suLmtrY2Njay4uJyxcbiAgICAna2Njay4uLi4ua2NjY2NrLicsXG4gICAgJ2tjY2suLi4ua2tra2tra2snLFxuICAgICdrY2NrLi4uLi4uLi4uLi4uJyxcbiAgICAna2Njay4uLi4uLi5ray4uLicsXG4gICAgJy5rY2NrLi4uLi5rY2NrLi4nLFxuICAgICcua2NjY2tray5rY2Njay4uJyxcbiAgICAnLi5ra2NjY2NjY2Njay4uLicsXG4gICAgJy4uLi5ra2tra2tray4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgdzogJyNmZmZmZmYnLFxuICAgIGM6ICcjNGRlZWVhJyxcbiAgfSxcbik7XG5cbi8vIFx1OTdGM1x1NjU0OFx1NUYwMCAoU291bmQgT24pXG5jb25zdCBJQ09OX1NPVU5EX09OID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLmtray4uLi4uLicsXG4gICAgJy4uLi4uLmt3d2suLmtrLi4nLFxuICAgICcuLi4uLmt3d3NrLi4ua2NrJyxcbiAgICAnLi5ra2trd3Nzay5ray5rYycsXG4gICAgJy5rc3Nzc3dzc2suLmtjLmsnLFxuICAgICcua3Nzc3N3c3NrLi5rYy5rJyxcbiAgICAnLmtzc3Nzd3Nzay4ua2MuaycsXG4gICAgJy5rc3Nzc3dzc2suLmtjLmsnLFxuICAgICcua3Nzc3N3c3NrLmtrLmtjJyxcbiAgICAnLi5ra2trd3Nzay4uLmtjaycsXG4gICAgJy4uLi4ua2Rkc2suLmtrLi4nLFxuICAgICcuLi4uLi5rZGRrLi4uLi4uJyxcbiAgICAnLi4uLi4uLmtray4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmZmZmJyxcbiAgICBzOiAnI2M4ZDZlOCcsXG4gICAgZDogJyM3Njg5YTgnLFxuICAgIGM6ICcjNGRlZWVhJyxcbiAgfSxcbik7XG5cbi8vIFx1OTdGM1x1NjU0OFx1NTE3MyAoU291bmQgT2ZmKVxuY29uc3QgSUNPTl9TT1VORF9PRkYgPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4ua2trLi4uLi4uJyxcbiAgICAnLi4uLi4ua3d3ay4uLi4uLicsXG4gICAgJy4uLi4ua3d3c2suLi4uLi4nLFxuICAgICcuLmtra2t3c3NrLmtrLmtrJyxcbiAgICAnLmtzc3Nzd3Nza2tya2tyaycsXG4gICAgJy5rc3Nzc3dzc2sua3Jyay4nLFxuICAgICcua3Nzc3N3c3NrLi5rcmsuJyxcbiAgICAnLmtzc3Nzd3Nzay5rcnJrLicsXG4gICAgJy5rc3Nzc3dzc2trcmtrcmsnLFxuICAgICcuLmtra2t3c3NrLmtrLmtrJyxcbiAgICAnLi4uLi5rZGRzay4uLi4uLicsXG4gICAgJy4uLi4uLmtkZGsuLi4uLi4nLFxuICAgICcuLi4uLi4ua2trLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgdzogJyNmZmZmZmYnLFxuICAgIHM6ICcjYzhkNmU4JyxcbiAgICBkOiAnIzc2ODlhOCcsXG4gICAgcjogJyNmZjRkNWEnLFxuICB9LFxuKTtcblxuLy8gXHU1MTczXHU5NUVEXHU2MzA5XHU5NEFFIChDbG9zZSBYKVxuY29uc3QgSUNPTl9DTE9TRSA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLmtray4uLi4uLmtray4uJyxcbiAgICAnLmtycnJrLi4uLmtycnJrLicsXG4gICAgJy5rcndycmsuLmtyd3Jyay4nLFxuICAgICcuLmtycnJrLi5rcnJyay4uJyxcbiAgICAnLi4ua3JycmtrcnJpay4uLicsXG4gICAgJy4uLi5rcnJycnJyay4uLi4nLFxuICAgICcuLi4ua3JycnJycmsuLi4uJyxcbiAgICAnLi4ua3JycmtycnJrLi4uLicsXG4gICAgJy4ua3JycmsuLmtycnJrLi4nLFxuICAgICcua3JycmsuLi4ua3JycmsuJyxcbiAgICAnLi5ra2suLi4uLi5ra2suLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmYzJjYycsXG4gICAgcjogJyNmZjRkNWEnLFxuICAgIGk6ICcjZmY0ZDVhJyxcbiAgfSxcbik7XG5cbi8vIFx1NjVCOVx1NTQxMVx1OTUyRSAoRC1QYWQgQ29udHJvbCBIaW50KVxuY29uc3QgSUNPTl9EUEFEID0gY29tcGlsZVBpeGVsR3JpZChcbiAgW1xuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi5ra2tra2suLi4uLicsXG4gICAgJy4uLi4ua3d3d3drLi4uLi4nLFxuICAgICcuLi4uLmt3Z2d3ay4uLi4uJyxcbiAgICAnLi4uLi5rZ2dnZ2suLi4uLicsXG4gICAgJy5ra2tra2dnZ2dra2tray4nLFxuICAgICcua3d3Z2dnZ2dnZ2dnZ2suJyxcbiAgICAnLmt3Z2dnZ3d3Z2dnZ2drLicsXG4gICAgJy5rZ2dnZ2d3d2dnZ2dnay4nLFxuICAgICcua2dnZ2dnZ2dnZ2dnZ2suJyxcbiAgICAnLmtra2trZ2dnZ2tra2trLicsXG4gICAgJy4uLi4ua2dnZ2drLi4uLi4nLFxuICAgICcuLi4uLmtnb29vay4uLi4uJyxcbiAgICAnLi4uLi5ra2tra2suLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgXSxcbiAge1xuICAgIHc6ICcjZmZmYmUwJyxcbiAgICBnOiAnI2ZmZDI0YycsXG4gICAgbzogJyNjOTc4MTAnLFxuICB9LFxuKTtcblxuLy8gXHU2NDQ3XHU2NzQ2IChUb3VjaCBKb3lzdGljayBIaW50KVxuY29uc3QgSUNPTl9UT1VDSCA9IGNvbXBpbGVQaXhlbEdyaWQoXG4gIFtcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gICAgJy4uLi4ua2tra2trLi4uLi4nLFxuICAgICcuLi4ua2Njd3djY2suLi4uJyxcbiAgICAnLi4ua2Njd3d3d2Njay4uLicsXG4gICAgJy4uLmtjY2NjY2NjY2suLi4nLFxuICAgICcuLi4ua2NjY2NjY2suLi4uJyxcbiAgICAnLi4uLi5ra2Nja2suLi4uLicsXG4gICAgJy4uLi4uLmtzc2suLi4uLi4nLFxuICAgICcuLi4uLi5rc3NrLi4uLi4uJyxcbiAgICAnLi4ua2trc3Nzc2tray4uLicsXG4gICAgJy4ua3Nzc3Nzc3Nzc3NrLi4nLFxuICAgICcua2RkZGRkZGRkZGRkZGsuJyxcbiAgICAnLmtra2tra2tra2tra2trLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICAgICcuLi4uLi4uLi4uLi4uLi4uJyxcbiAgICAnLi4uLi4uLi4uLi4uLi4uLicsXG4gIF0sXG4gIHtcbiAgICB3OiAnI2ZmZmZmZicsXG4gICAgYzogJyM0ZGVlZWEnLFxuICAgIHM6ICcjYzhkNmU4JyxcbiAgICBkOiAnIzZkN2E5NCcsXG4gIH0sXG4pO1xuXG4vLyBcdTgxRUFcdTUyQThcdTc3ODRcdTUxQzYgKEF1dG8tQXR0YWNrIEhpbnQpXG5jb25zdCBJQ09OX0FVVE8gPSBjb21waWxlUGl4ZWxHcmlkKFxuICBbXG4gICAgJy4uLi4uLi5ray4uLi4uLi4nLFxuICAgICcuLi4uLi5rZ2drLi4uLi4uJyxcbiAgICAnLi4uLmtrZ2dnZ2trLi4uLicsXG4gICAgJy4uLmtnZ2tra2tnZ2suLi4nLFxuICAgICcuLmtnZ2suLi4ua2dnay4uJyxcbiAgICAnLi5rZ2suLmtrLi5rZ2suLicsXG4gICAgJy5rZ2drLmt3d2sua2dnay4nLFxuICAgICdrZ2dnay5rd3drLmtnZ2drJyxcbiAgICAnLmtnZ2sua3d3ay5rZ2drLicsXG4gICAgJy4ua2drLi5ray4ua2drLi4nLFxuICAgICcuLmtnZ2suLi4ua2dnay4uJyxcbiAgICAnLi4ua2dna2tra2dnay4uLicsXG4gICAgJy4uLi5ra2dnZ2dray4uLi4nLFxuICAgICcuLi4uLi5rZ2drLi4uLi4uJyxcbiAgICAnLi4uLi4uLmtrLi4uLi4uLicsXG4gICAgJy4uLi4uLi4uLi4uLi4uLi4nLFxuICBdLFxuICB7XG4gICAgZzogJyM1OGUyNjcnLFxuICAgIHc6ICcjZmZmZmZmJyxcbiAgfSxcbik7XG5cbmV4cG9ydCBjb25zdCBTS0lMTF9WSVNVQUxTOiBSZWNvcmQ8c3RyaW5nLCBTa2lsbFZpc3VhbD4gPSB7XG4gIHdlYXBvbl9jcm9zc2JvdzogeyBhY2NlbnQ6ICcjNGRlZWVhJywgc3ZnOiBJQ09OX0NST1NTQk9XIH0sXG4gIGF0dGFja191cDogeyBhY2NlbnQ6ICcjZmY1ZTY2Jywgc3ZnOiBJQ09OX1NXT1JEIH0sXG4gIHdlYXBvbl9maXJlOiB7IGFjY2VudDogJyNmZjZhMmInLCBzdmc6IElDT05fRklSRUJBTEwgfSxcbiAgaGFzdGVfdXA6IHsgYWNjZW50OiAnI2ZmZDI0YycsIHN2ZzogSUNPTl9MSUdIVE5JTkcgfSxcbiAgd2VhcG9uX3B1bHNlOiB7IGFjY2VudDogJyM1ZWY1ZmYnLCBzdmc6IElDT05fU0hJRUxEIH0sXG4gIHNwZWVkX3VwOiB7IGFjY2VudDogJyM0ZGVlZWEnLCBzdmc6IElDT05fQk9PVFMgfSxcbiAgbWFnbmV0OiB7IGFjY2VudDogJyM2NmIyZmYnLCBzdmc6IElDT05fTUFHTkVUIH0sXG4gIHZpdGFsaXR5OiB7IGFjY2VudDogJyNmZjRkNmQnLCBzdmc6IElDT05fSEVBUlQgfSxcbiAgYXJlYV91cDogeyBhY2NlbnQ6ICcjYzU3YmZmJywgc3ZnOiBJQ09OX0NSSVRfU1RBUiB9LFxuICBtdWx0aXNob3Q6IHsgYWNjZW50OiAnIzU4ZTI2NycsIHN2ZzogSUNPTl9NVUxUSVNIT1QgfSxcbiAgd2VhcG9uX2F4ZTogeyBhY2NlbnQ6ICcjZmY5ZDNiJywgc3ZnOiBJQ09OX0FYRSB9LFxuICBncmVlZDogeyBhY2NlbnQ6ICcjZmZkMjRjJywgc3ZnOiBJQ09OX0NPSU4gfSxcbn07XG5cbmV4cG9ydCBjb25zdCBVSV9JQ09OUyA9IHtcbiAgaGVhcnQ6IElDT05fSEVBUlQsXG4gIHdhdmU6IElDT05fRkxBRyxcbiAgbGV2ZWw6IElDT05fU1RBUixcbiAgc2NvcmU6IElDT05fVFJPUEhZLFxuICBraWxsczogSUNPTl9TS1VMTCxcbiAgZ29sZDogSUNPTl9DT0lOLFxuICBoaWdoc2NvcmU6IElDT05fQ1JPV04sXG4gIHhwOiBJQ09OX0dFTSxcbiAgYm9zczogSUNPTl9CT1NTLFxuICByb2FkOiBJQ09OX0JPT1RTLFxuICBwbGF5OiBJQ09OX1BMQVksXG4gIHBhdXNlOiBJQ09OX1BBVVNFLFxuICBjb2RleDogSUNPTl9DT0RFWCxcbiAgcmVzdGFydDogSUNPTl9SRVNUQVJULFxuICBzb3VuZE9uOiBJQ09OX1NPVU5EX09OLFxuICBzb3VuZE9mZjogSUNPTl9TT1VORF9PRkYsXG4gIGNsb3NlOiBJQ09OX0NMT1NFLFxuICBkcGFkOiBJQ09OX0RQQUQsXG4gIHRvdWNoOiBJQ09OX1RPVUNILFxuICBhdXRvOiBJQ09OX0FVVE8sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgdHlwZSBVaUljb25LZXkgPSBrZXlvZiB0eXBlb2YgVUlfSUNPTlM7XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTS0lMTF9WSVNVQUxTLCBVSV9JQ09OUywgVWlJY29uS2V5IH0gZnJvbSAnLi9pY29ucyc7XG5pbXBvcnQgeyBIdWRTbmFwc2hvdCwgU0tJTExfQ09ERVgsIFVwZ3JhZGVPcHRpb24gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlQ2hvaWNlSXRlbSB7XG4gIG9wdGlvbjogVXBncmFkZU9wdGlvbjtcbiAgY3VycmVudExldmVsOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlUGF1c2U6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0VXBncmFkZTogKGlkOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHJlYWRvbmx5IGRhbWFnZVZpZ25ldHRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RhbWFnZS12aWduZXR0ZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBocFRyYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ocC10cmFjaycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBocEZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhwLWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHBUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ocC10ZXh0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHhwRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQteHAtZmlsbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSB4cFRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXhwLXRleHQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgd2F2ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXZlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHdhdmVUaW1lckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13YXZlLXRpbWVyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGxldmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHJvYWRCdWZmRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvYWQtYnVmZicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBoaWdoU2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGlnaHNjb3JlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGtpbGxzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWtpbGxzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdvbGRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZ29sZCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IHdhdmVCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F2ZS1iYW5uZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgd2F2ZUJhbm5lckljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2F2ZS1iYW5uZXItaWNvbicpITtcbiAgcHJpdmF0ZSByZWFkb25seSB3YXZlQmFubmVyVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3YXZlLWJhbm5lci10ZXh0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJvc3NCYXJXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jvc3MtYmFyLXdyYXAnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYm9zc05hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3NzLW5hbWUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYm9zc0hwRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3NzLWhwLWZpbGwnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYm9zc0hwVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3NzLWhwLXRleHQnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBzY3JlZW5UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JlZW4tdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVIaWdoU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtaGlnaHNjb3JlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHNjcmVlbkxldmVsVXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NyZWVuLWxldmVsdXAnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1jYXJkcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzY3JlZW5QYXVzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JlZW4tcGF1c2UnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGF1c2VXYXZlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLXdhdmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGF1c2VLaWxscyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXVzZS1raWxscycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwYXVzZVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLXNjb3JlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHNjcmVlbkNvZGV4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmVlbi1jb2RleCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb2RleExpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29kZXgtbGlzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzY3JlZW5HYW1lT3ZlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JlZW4tZ2FtZW92ZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgbmV3UmVjb3JkQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV3LXJlY29yZC1iYWRnZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnb1dhdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28td2F2ZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnb0tpbGxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWtpbGxzJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdvR29sZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1nb2xkJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdvU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZ29IaWdoU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28taGlnaHNjb3JlJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQ29kZXhUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY29kZXgtdGl0bGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Db2RleFBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb2RleC1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkNvZGV4Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvZGV4LWNsb3NlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuQ29kZXhCYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb2RleC1iYWNrJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYXVzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blJlc3VtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVzdGFydFBhdXNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LXBhdXNlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYmFubmVyVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlQ2hvaWNlczogVXBncmFkZUNob2ljZUl0ZW1bXSA9IFtdO1xuICBwcml2YXRlIGN1cnJlbnRTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGNvZGV4T3BlbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgcmVhZG9ubHkgYXVkaW86IEF1ZGlvTWFuYWdlcixcbiAgICBwcml2YXRlIHJlYWRvbmx5IGNhbGxiYWNrczogVUlDYWxsYmFja3MsXG4gICkge1xuICAgIHRoaXMuaHlkcmF0ZVN0YXRpY0ljb25zKCk7XG4gICAgdGhpcy5idWlsZENvZGV4TGlzdCgpO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VDb2RleCgpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db2RleFRpdGxlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuQ29kZXgoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29kZXhQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkNvZGV4KCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBoYW5kbGVDbG9zZUNvZGV4ID0gKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZUNvZGV4KCk7XG4gICAgfTtcbiAgICB0aGlzLmJ0bkNvZGV4Q2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVDbG9zZUNvZGV4KTtcbiAgICB0aGlzLmJ0bkNvZGV4QmFjay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGhhbmRsZUNsb3NlQ29kZXgpO1xuICAgIHRoaXMuc2NyZWVuQ29kZXguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnNjcmVlbkNvZGV4KSB7XG4gICAgICAgIGhhbmRsZUNsb3NlQ29kZXgoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VDb2RleCgpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnRQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2xvc2VDb2RleCgpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBhdXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVQYXVzZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN1bWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlQ29kZXgoKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKG11dGVkKTtcbiAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmNvZGV4T3Blbikge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICB0aGlzLmNsb3NlQ29kZXgoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmN1cnJlbnRTY3JlZW4gPT09ICdsZXZlbHVwJykge1xuICAgICAgICBpZiAoKGUua2V5ID09PSAnMScgfHwgZS5jb2RlID09PSAnRGlnaXQxJyB8fCBlLmNvZGUgPT09ICdOdW1wYWQxJykgJiYgdGhpcy5hY3RpdmVDaG9pY2VzWzBdKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucGlja1VwZ3JhZGUodGhpcy5hY3RpdmVDaG9pY2VzWzBdLm9wdGlvbi5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAnMicgfHwgZS5jb2RlID09PSAnRGlnaXQyJyB8fCBlLmNvZGUgPT09ICdOdW1wYWQyJykgJiYgdGhpcy5hY3RpdmVDaG9pY2VzWzFdKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucGlja1VwZ3JhZGUodGhpcy5hY3RpdmVDaG9pY2VzWzFdLm9wdGlvbi5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAnMycgfHwgZS5jb2RlID09PSAnRGlnaXQzJyB8fCBlLmNvZGUgPT09ICdOdW1wYWQzJykgJiYgdGhpcy5hY3RpdmVDaG9pY2VzWzJdKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucGlja1VwZ3JhZGUodGhpcy5hY3RpdmVDaG9pY2VzWzJdLm9wdGlvbi5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgICB9IGVsc2UgaWYgKChlLmtleSA9PT0gJ3AnIHx8IGUua2V5ID09PSAnUCcgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSAmJiAodGhpcy5jdXJyZW50U2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5jdXJyZW50U2NyZWVuID09PSAncGF1c2VkJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlUGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUljb24obXV0ZWQpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoeWRyYXRlU3RhdGljSWNvbnMoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSBkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignW2RhdGEtaWNvbl0nKTtcbiAgICBub2Rlcy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3Qga2V5ID0gZWwuZGF0YXNldC5pY29uIGFzIFVpSWNvbktleSB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChrZXkgJiYgVUlfSUNPTlNba2V5XSkge1xuICAgICAgICBlbC5pbm5lckhUTUwgPSBVSV9JQ09OU1trZXldO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlSWNvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGljb25TbG90ID0gdGhpcy5idG5NdXRlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KCcucHgtaWNvbicpO1xuICAgIGlmIChpY29uU2xvdCkge1xuICAgICAgaWNvblNsb3QuaW5uZXJIVE1MID0gbXV0ZWQgPyBVSV9JQ09OUy5zb3VuZE9mZiA6IFVJX0lDT05TLnNvdW5kT247XG4gICAgfVxuICAgIHRoaXMuYnRuTXV0ZS50aXRsZSA9IG11dGVkID8gJ1x1OTdGM1x1NjU0ODogXHU1MTczIChNKScgOiAnXHU5N0YzXHU2NTQ4OiBcdTVGMDAgKE0pJztcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb2RleExpc3QoKTogdm9pZCB7XG4gICAgdGhpcy5jb2RleExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBTS0lMTF9DT0RFWCkge1xuICAgICAgY29uc3QgdmlzID0gU0tJTExfVklTVUFMU1tlbnRyeS5pZF07XG4gICAgICBjb25zdCBhY2NlbnQgPSB2aXM/LmFjY2VudCA/PyAnI2ZmZDI0Yyc7XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnY29kZXgtcm93JztcbiAgICAgIHJvdy5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1jYXJkLWFjY2VudCcsIGFjY2VudCk7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtaWNvblwiPiR7dmlzID8gdmlzLnN2ZyA6ICcnfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtaW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb2RleC1uYW1lLWxpbmVcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY29kZXgtbmFtZVwiPiR7ZW50cnkubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNvZGV4LXRhZ1wiPiR7ZW50cnkudGFnfTwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiY29kZXgtZGVzY1wiPiR7ZW50cnkuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuY29kZXhMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ29kZXgoKTogdm9pZCB7XG4gICAgdGhpcy5jb2RleE9wZW4gPSB0cnVlO1xuICAgIHRoaXMuc2NyZWVuQ29kZXguY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlQ29kZXgoKTogdm9pZCB7XG4gICAgdGhpcy5jb2RleE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNjcmVlbkNvZGV4LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBwaWNrVXBncmFkZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0VXBncmFkZShpZCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckRhbWFnZUZsYXNoKCk6IHZvaWQge1xuICAgIHRoaXMuZGFtYWdlVmlnbmV0dGUuY2xhc3NMaXN0LnJlbW92ZSgnZmxhc2gtYWN0aXZlJyk7XG4gICAgLy8gRm9yY2UgcmVmbG93IHNvIHJhcGlkIGNvbnNlY3V0aXZlIGhpdHMgY2xlYW5seSByZS10cmlnZ2VyIHRoZSBmbGFzaFxuICAgIHZvaWQgdGhpcy5kYW1hZ2VWaWduZXR0ZS5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmRhbWFnZVZpZ25ldHRlLmNsYXNzTGlzdC5hZGQoJ2ZsYXNoLWFjdGl2ZScpO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlSGlnaFNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlSGlnaFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93V2F2ZUJhbm5lcih0ZXh0OiBzdHJpbmcsIGlzQm9zcyA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmFubmVyVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmJhbm5lclRpbWVvdXQpO1xuICAgICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy53YXZlQmFubmVySWNvbi5pbm5lckhUTUwgPSBpc0Jvc3MgPyBVSV9JQ09OUy5ib3NzIDogVUlfSUNPTlMud2F2ZTtcbiAgICB0aGlzLndhdmVCYW5uZXJUZXh0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLndhdmVCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ2Jvc3Mtd2FybmluZycpO1xuICAgIGlmIChpc0Jvc3MpIHtcbiAgICAgIHRoaXMud2F2ZUJhbm5lci5jbGFzc0xpc3QuYWRkKCdib3NzLXdhcm5pbmcnKTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy53YXZlQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5iYW5uZXJUaW1lb3V0ID0gbnVsbDtcbiAgICB9LCBpc0Jvc3MgPyAzNDAwIDogMjIwMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0xldmVsVXBDaG9pY2VzKGNob2ljZXM6IFVwZ3JhZGVDaG9pY2VJdGVtW10pOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUNob2ljZXMgPSBjaG9pY2VzO1xuICAgIHRoaXMudXBncmFkZUdyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgY2hvaWNlcy5mb3JFYWNoKChpdGVtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAndXBncmFkZS1jYXJkJztcbiAgICAgIGNvbnN0IHZpcyA9IFNLSUxMX1ZJU1VBTFNbaXRlbS5vcHRpb24uaWRdO1xuICAgICAgY29uc3QgYWNjZW50ID0gdmlzPy5hY2NlbnQgPz8gJyNmZmQyNGMnO1xuICAgICAgY2FyZC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1jYXJkLWFjY2VudCcsIGFjY2VudCk7XG5cbiAgICAgIGNvbnN0IGxldmVsQmFkZ2UgPVxuICAgICAgICBpdGVtLmN1cnJlbnRMZXZlbCA9PT0gMFxuICAgICAgICAgID8gJ05FVydcbiAgICAgICAgICA6IGBMdi4ke2l0ZW0uY3VycmVudExldmVsfVx1MjE5MiR7aXRlbS5jdXJyZW50TGV2ZWwgKyAxfWA7XG4gICAgICBjb25zdCBpY29uSHRtbCA9IHZpcyA/IHZpcy5zdmcgOiBgPHNwYW4+JHtpdGVtLm9wdGlvbi5pY29ufTwvc3Bhbj5gO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ1cGdyYWRlLWhvdGtleSBwaXhlbC1udW1cIj4ke2lkeCArIDF9PC9zcGFuPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pY29uXCI+JHtpY29uSHRtbH08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtYm9keVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLW5hbWUtcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtbmFtZVwiPiR7aXRlbS5vcHRpb24ubmFtZX08L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInVwZ3JhZGUtdGFnIHBpeGVsLW51bVwiPiR7bGV2ZWxCYWRnZX08L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtZGVzY1wiPiR7aXRlbS5vcHRpb24uZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucGlja1VwZ3JhZGUoaXRlbS5vcHRpb24uaWQpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnVwZ3JhZGVHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHJlbmRlclNuYXBzaG90KHNuYXA6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50U2NyZWVuID0gc25hcC5zY3JlZW47XG5cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCBzbmFwLnNjcmVlbiA9PT0gJ2xldmVsdXAnIHx8IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmNsb3NlQ29kZXgoKTtcbiAgICB9XG5cbiAgICBjb25zdCBzaG93SHVkID0gc25hcC5zY3JlZW4gIT09ICd0aXRsZSc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaHVkLWhpZGRlbicsICFzaG93SHVkKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QudG9nZ2xlKCdodWQtaGlkZGVuJywgIXNob3dIdWQpO1xuXG4gICAgdGhpcy5zY3JlZW5UaXRsZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5zY3JlZW5MZXZlbFVwLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnbGV2ZWx1cCcpO1xuICAgIHRoaXMuc2NyZWVuUGF1c2UuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5zY3JlZW4gIT09ICdwYXVzZWQnKTtcbiAgICB0aGlzLnNjcmVlbkdhbWVPdmVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAnZ2FtZW92ZXInKTtcblxuICAgIHRoaXMudGl0bGVIaWdoU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5oaWdoU2NvcmUpO1xuXG4gICAgaWYgKCFzaG93SHVkKSB7XG4gICAgICB0aGlzLmJvc3NCYXJXcmFwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGhwUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoc25hcC5ocCAvIE1hdGgubWF4KDEsIHNuYXAubWF4SHApKSAqIDEwMCkpO1xuICAgIHRoaXMuaHBGaWxsLnN0eWxlLndpZHRoID0gYCR7aHBQY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLmhwVGV4dC50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChzbmFwLmhwKX0gLyAke01hdGguY2VpbChzbmFwLm1heEhwKX1gO1xuICAgIHRoaXMuaHBUcmFjay5jbGFzc0xpc3QudG9nZ2xlKCdocC1sb3cnLCBocFBjdCA+IDAgJiYgaHBQY3QgPD0gMzApO1xuXG4gICAgY29uc3QgeHBQY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzbmFwLnhwIC8gTWF0aC5tYXgoMSwgc25hcC54cFRvTmV4dCkpICogMTAwKSk7XG4gICAgdGhpcy54cEZpbGwuc3R5bGUud2lkdGggPSBgJHt4cFBjdC50b0ZpeGVkKDEpfSVgO1xuICAgIHRoaXMueHBUZXh0LnRleHRDb250ZW50ID0gYCR7TWF0aC5mbG9vcihzbmFwLnhwKX0gLyAke3NuYXAueHBUb05leHR9YDtcblxuICAgIHRoaXMud2F2ZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAud2F2ZSk7XG4gICAgdGhpcy53YXZlVGltZXJFbC50ZXh0Q29udGVudCA9IGAke01hdGguY2VpbChzbmFwLndhdmVUaW1lTGVmdCl9c2A7XG4gICAgdGhpcy5sZXZlbEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAubGV2ZWwpO1xuICAgIHRoaXMucm9hZEJ1ZmZFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc25hcC5vblJvYWQpO1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aGlzLmhpZ2hTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuaGlnaFNjb3JlKTtcbiAgICB0aGlzLmtpbGxzRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5raWxscyk7XG4gICAgdGhpcy5nb2xkRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5nb2xkKTtcblxuICAgIGlmIChzbmFwLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHtcbiAgICAgIHRoaXMucGF1c2VXYXZlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAud2F2ZSk7XG4gICAgICB0aGlzLnBhdXNlS2lsbHMudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5raWxscyk7XG4gICAgICB0aGlzLnBhdXNlU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuYm9zcyAmJiBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5ib3NzQmFyV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYm9zc05hbWVFbC50ZXh0Q29udGVudCA9IHNuYXAuYm9zcy5uYW1lO1xuICAgICAgY29uc3QgYlBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHNuYXAuYm9zcy5ocCAvIE1hdGgubWF4KDEsIHNuYXAuYm9zcy5tYXhIcCkpICogMTAwKSk7XG4gICAgICB0aGlzLmJvc3NIcEZpbGwuc3R5bGUud2lkdGggPSBgJHtiUGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgICB0aGlzLmJvc3NIcFRleHQudGV4dENvbnRlbnQgPSBgJHtNYXRoLmNlaWwoc25hcC5ib3NzLmhwKX0gLyAke01hdGguY2VpbChzbmFwLmJvc3MubWF4SHApfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYm9zc0JhcldyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmdvV2F2ZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLndhdmUpO1xuICAgICAgdGhpcy5nb0tpbGxzLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAua2lsbHMpO1xuICAgICAgdGhpcy5nb0dvbGQudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5nb2xkKTtcbiAgICAgIHRoaXMuZ29TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICAgIHRoaXMuZ29IaWdoU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5oaWdoU2NvcmUpO1xuICAgICAgdGhpcy5uZXdSZWNvcmRCYWRnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc25hcC5pc05ld1JlY29yZCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9BQU8sWUFBWTtBQUczRixpQkFBSyxhQUFhO0FBQ2xCLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssY0FBYztBQUNuQixpQkFBSyxNQUFNO0FBR1gsaUJBQUssYUFBYTtBQUdsQixpQkFBSyxPQUFPO0FBRVosbUJBQU87QUFBQSxVQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBT0EsUUFBUSxTQUFTLEtBQUs7QUFDcEIsZ0JBQUksT0FBTyxRQUFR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QUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxnQkFBZ0I7QUFBQSxJQUNwQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxpQkFBaUI7QUFBQSxJQUNyQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxjQUFjO0FBQUEsSUFDbEI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sYUFBYTtBQUFBLElBQ2pCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLGNBQWM7QUFBQSxJQUNsQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxhQUFhO0FBQUEsSUFDakI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0saUJBQWlCO0FBQUEsSUFDckI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0saUJBQWlCO0FBQUEsSUFDckI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sV0FBVztBQUFBLElBQ2Y7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sWUFBWTtBQUFBLElBQ2hCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLGdCQUFnQjtBQUFBLElBQ3BCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFPQSxNQUFNLFlBQVk7QUFBQSxJQUNoQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxZQUFZO0FBQUEsSUFDaEI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sY0FBYztBQUFBLElBQ2xCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLGFBQWE7QUFBQSxJQUNqQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxhQUFhO0FBQUEsSUFDakI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sV0FBVztBQUFBLElBQ2Y7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sWUFBWTtBQUFBLElBQ2hCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLFlBQVk7QUFBQSxJQUNoQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxhQUFhO0FBQUEsSUFDakI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sYUFBYTtBQUFBLElBQ2pCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsTUFDSCxHQUFHO0FBQUEsSUFDTDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLGVBQWU7QUFBQSxJQUNuQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxnQkFBZ0I7QUFBQSxJQUNwQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxpQkFBaUI7QUFBQSxJQUNyQjtBQUFBLE1BQ0U7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLE1BQ0gsR0FBRztBQUFBLElBQ0w7QUFBQSxFQUNGO0FBR0EsTUFBTSxhQUFhO0FBQUEsSUFDakI7QUFBQSxNQUNFO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxNQUNILEdBQUc7QUFBQSxJQUNMO0FBQUEsRUFDRjtBQUdBLE1BQU0sWUFBWTtBQUFBLElBQ2hCO0FBQUEsTUFDRTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFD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ZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLE9BQU8sQ0FBQyxLQUFLO0FBQUEsSUFDZjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLFVBQU0sZUFBZSxNQUFNO0FBQ3pCLFlBQU0sSUFBSSxPQUFPLGNBQWM7QUFDL0IsWUFBTSxJQUFJLE9BQU8sZUFBZTtBQUNoQyxVQUFJLEtBQUssT0FBTztBQUNkLGFBQUssTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLFVBQVUsWUFBWTtBQUU5QyxVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sY0FBYztBQUFBLE1BQzdCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sV0FBVyxPQUFPO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLGdCQUFnQjtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxpQkFBaUI7QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImRlcHRoWSIsICJpc0ZseWluZyIsICJQaGFzZXIiXQp9Cg==
