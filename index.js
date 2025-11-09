var fs = require('fs');
var canvas = require('canvas');
var prompt_ = require('prompt-sync');
var prompt = prompt_();

function importImage(img) {return new Promise(async (resolve)=>{
    var _im = await canvas.loadImage(fs.readFileSync(img));
    var input = canvas.createCanvas(_im.naturalWidth, _im.naturalHeight);
    var inCTX = input.getContext('2d');
    inCTX.drawImage(_im, 0, 0);
    resolve({res: [_im.naturalWidth, _im.naturalHeight], inCTX})
})}

function writeCanvas(canva, path) {return new Promise(resolve => {
    canva.toBuffer((err, buffer) => {
        if(err) {
            throw err;
        }
        fs.writeFileSync(path, buffer);
        console.log('Done!')
        resolve();
    })
})}

async function generator(fpath, dpath) {
    console.log('Please wait, your image is being processed...')
    var {inCTX, res} = await importImage(fpath, inCTX);
    var img = canvas.createCanvas(...res);
    var [w, h] = res;
    var ctx = img.getContext('2d');
    for(var x = 0; x < w; x++) {
        for(var y = 0; y < h; y++) {
            var dat = Array.from(inCTX.getImageData(x, y, 1, 1).data);
            var average = [];
            for(j = 0; j < dat.length; j++) {
                average.push(((Math.round(dat[j]/6)*6) * 0.63) + (dat[j] * 0.37));
            }
            ctx.fillStyle = `rgba(${average.join(', ')})`;
            ctx.fillRect(x, y, 1, 1);
        }
    }
    await writeCanvas(img, dpath);
};

generator(prompt('Input image path? '), prompt('Output image path (.png)? '));

