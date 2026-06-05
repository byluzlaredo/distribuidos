// hardhat.config.js
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.19",
  networks: {
    sepolia: {
      url: "https://eth-sepolia.g.alchemy.com/v2/nqE1OvUgW7_JlFA_-RRul",
      accounts: [
        "434c2ef066f7b1ee059797ffdec0bb76989342ebcef50440d7dca0ea6eb58dc4"
      ]
    }
  }
};
