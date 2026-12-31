"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerLocale = exports.getLocale = exports.en = void 0;
__exportStar(require("./converter.js"), exports);
__exportStar(require("./describer.js"), exports);
__exportStar(require("./locale-loader.js"), exports);
__exportStar(require("./next-runs.js"), exports);
__exportStar(require("./validator.js"), exports);
var index_js_1 = require("./locales/index.js");
Object.defineProperty(exports, "en", { enumerable: true, get: function () { return index_js_1.en; } });
Object.defineProperty(exports, "getLocale", { enumerable: true, get: function () { return index_js_1.getLocale; } });
Object.defineProperty(exports, "registerLocale", { enumerable: true, get: function () { return index_js_1.registerLocale; } });
