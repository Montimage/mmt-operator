'use strict';

const ipaddr = require('ipaddr.js');

function parse(ip) {
	if (typeof ip !== 'string')
		return null;
	try {
		return ipaddr.parse(ip);
	} catch (err) {
		return null;
	}
}

function prefixMaskBytes(bitCount, byteCount) {
	const bytes = new Array(byteCount).fill(0);
	for (let bit = 0; bit < bitCount; bit++)
		bytes[Math.floor(bit / 8)] |= 0x80 >> (bit % 8);
	return bytes;
}

function maskBytes(mask, parsedIp) {
	const byteCount = parsedIp.kind() === 'ipv4' ? 4 : 16;

	if (typeof mask === 'number' || (typeof mask === 'string' && /^\d+$/.test(mask))) {
		const bits = parseInt(mask, 10);
		if (bits >= 0 && bits <= byteCount * 8)
			return prefixMaskBytes(bits, byteCount);
		return null;
	}

	if (typeof mask !== 'string')
		return null;

	try {
		if (parsedIp.kind() === 'ipv4' && ipaddr.IPv4.isValid(mask))
			return ipaddr.IPv4.parse(mask).toByteArray();
		if (parsedIp.kind() === 'ipv6' && ipaddr.IPv6.isValid(mask))
			return ipaddr.IPv6.parse(mask).toByteArray();
	} catch (err) {
		return null;
	}
	return null;
}

function applyMask(parsedIp, mask) {
	const netmask = maskBytes(mask, parsedIp);
	if (!netmask)
		return null;
	return parsedIp.toByteArray().map((byte, index) => byte & netmask[index]);
}

function bytesToString(bytes, kind) {
	if (kind === 'ipv4')
		return bytes.join('.');

	const groups = [];
	for (let i = 0; i < 16; i += 2)
		groups.push(((bytes[i] << 8) | bytes[i + 1]).toString(16));
	return groups.join(':');
}

function networkAddress(ip, mask) {
	const parsedIp = parse(ip);
	if (!parsedIp)
		return null;
	const bytes = applyMask(parsedIp, mask);
	return bytes ? bytesToString(bytes, parsedIp.kind()) : null;
}

function contains(network, mask, ip) {
	const parsedNetwork = parse(network);
	const parsedIp = parse(ip);
	if (!parsedNetwork || !parsedIp || parsedNetwork.kind() !== parsedIp.kind())
		return false;

	const networkBytes = applyMask(parsedNetwork, mask);
	const ipBytes = applyMask(parsedIp, mask);
	return !!networkBytes && !!ipBytes && networkBytes.every((byte, index) => byte === ipBytes[index]);
}

module.exports = {
	isV4Format: function(ip) { return ipaddr.IPv4.isValid(ip); },
	isV6Format: function(ip) { return ipaddr.IPv6.isValid(ip); },
	mask: networkAddress,
	subnet: function(network, mask) {
		return {
			contains: function(ip) {
				return contains(network, mask, ip);
			}
		};
	}
};
