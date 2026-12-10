'use strict';

const snappy = require('snappy7');

function withCallback(promise, callback) {
	if (typeof callback === 'function') {
		promise.then(
			function(result) { callback(null, result); },
			function(error) { callback(error); }
		);
	}
	return promise;
}

exports.compress = function(input, callback) {
	return withCallback(snappy.compress(input), callback);
};

exports.uncompress = function(input, callback) {
	return withCallback(snappy.uncompress(input), callback);
};

exports.compressSync = snappy.compressSync;
exports.uncompressSync = snappy.uncompressSync;
