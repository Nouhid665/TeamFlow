//helper function 

const crypto = require("crypto")

function generateToken(){
    //generate a random string
    const token = crypto.randomBytes(32).toString("hex")
    const tokenHash = hashToken(token)
    return {token, tokenHash}
}
//hash the token
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex")
}

module.exports = { generateToken, hashToken }