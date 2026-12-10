var assert = require("assert");
var fs     = require("fs");
var os     = require("os");
var path   = require("path");
var Probe  = require("../libs/Probe");

describe("Probe", function(){
  describe("set and get input-source", function(){
    it("should have the same value", function( done ){
      var dir = fs.mkdtempSync(path.join(os.tmpdir(), "mmt-probe-conf-"));
      var configFile = path.join(dir, "online.conf");
      fs.writeFileSync(configFile, 'input-source = "lo"\n');

      var probe = new Probe("online", { configFile: configFile });
      probe.updateInputSource("eth0", function( err ){
        assert.ifError( err );
        probe.get_input_source( function(err, iface ){
          assert.ifError( err );
          assert.equal(iface, "eth0");
          fs.rmSync(dir, { recursive: true, force: true });
          done();
        });
      })
    });
  });
});
