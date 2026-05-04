const axios = require("axios");

const tronscan = {
  // ----------------------------------------------------------------
  // Get transaction from tronscan for cron
  // ----------------------------------------------------------------

  transactions: async (address) => {
    try {
      const now = new Date();
      const startTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      ).getTime();
      const endTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      ).getTime();

      // Construct the API URL
      // const url = `${apiUrl}?sort=-timestamp&count=true&limit=20&start=0&start_timestamp=${startTime}&end_timestamp=${endTime}&address=${address}`;
      const url = `${process.env.TRONAPI}?&trc20Id=${process.env.CONTRACTADDRESS}&address=${address}&sort=-timestamp&start=0&start_timestamp=${startTime}&end_timestamp=${endTime}`;

      const response = await axios.get(url);

      return response?.data?.data;
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  },

  // ----------------------------------------------------------------
  // Get transaction from tronscan for a user
  // ----------------------------------------------------------------

  userTransactions: async (address) => {
    try {
      let url = `https://api.trongrid.io/v1/accounts/${address}/transactions/trc20?contract_address=${process.env.CONTRACTADDRESS}&only_to=true`;

      // const url = `${process.env.TRONAPI}?&trc20Id=${process.env.CONTRACTADDRESS}&address=${address.toLowerCase()}&sort=-timestamp&start=0`;
      console.log("url", url);
      const response = await axios.get(url);

      return response?.data?.data;
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  },

  // ----------------------------------------------------------------
  // Trasfer USDT to admin account
  // ----------------------------------------------------------------

  transferUSDT: async (tronWeb, from_address, to_address, amount) => {
    try {
      const functionSelector = "transfer(address,uint256)";
      const parameter = [
        { type: "address", value: to_address },
        { type: "uint256", value: amount },
      ];

      const tx = await tronWeb.transactionBuilder.triggerSmartContract(
        process.env.CONTRACTADDRESS,
        functionSelector,
        {},
        parameter,
        from_address
      );
      const signedTx = await tronWeb.trx.sign(tx.transaction);
      const receipt = await tronWeb.trx.sendRawTransaction(signedTx);
      if (receipt.result) {
        console.log(
          "USDT Transaction broadcasted successfully! TxID:",
          receipt.txid
        );
        return receipt.txid;
        // Check transaction status
        const confirmedTx = await tronWeb.trx.getTransactionInfo(receipt.txid);
        if (confirmedTx.receipt && confirmedTx.receipt.result === "SUCCESS") {
          console.log("USDT Transaction confirmed successfully!");
          return true;
        } else {
          console.log("USDT Transaction failed after broadcasting.");
          return false;
        }
      } else {
        console.log("USDT Transaction failed to broadcast.");
        return false;
      }
    } catch (error) {
      console.error("Error transferring USDT:", error);
      return false;
    }
  },

  // ----------------------------------------------------------------
  // Trasfer TRX to admin account
  // ----------------------------------------------------------------

  transferTRX: async (tronWeb, from_address, to_address, amount) => {
    try {
      const options = {};
      const transaction = await tronWeb.transactionBuilder.sendTrx(
        to_address,
        amount,
        from_address,
        options
      );
      console.log("transaction", transaction);
      const signedTx = await tronWeb.trx.sign(transaction);
      const receipt = await tronWeb.trx.sendRawTransaction(signedTx);
      console.log('rec',receipt)
      if (receipt.result) {
        console.log(
          "Transaction broadcasted successfully! TxID:",
          receipt.txid
        );

        // Check transaction status
        return true
        const confirmedTx = await tronWeb.trx.getTransactionInfo(receipt.txid);
        if (confirmedTx.receipt && confirmedTx.receipt.result === "SUCCESS") {
          console.log("Transaction confirmed successfully!");
          return true;
        } else {
          console.log("Transaction failed after broadcasting.");
          return false;
        }
      } else {
        console.log("Transaction failed to broadcast.");
        return false;
      }
    } catch (error) {
      console.error("Error transferring TRX:", error);
      return false;
    }
  },



};

// wall.receiveTrx = async (userId, coinId, adr, contractAddr) => {
//     // let url = "https://api.bscscan.com/api?module=account&action=tokentx&contractaddress=0x55d398326f99059fF775485246999027B3197955" + "&page=1&offset=5&startblock=0&endblock=999999999&sort=asc&apikey="
//     let url = `https://api.trongrid.io/v1/accounts/${adr}/transactions/trc20?contract_address=TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t&only_to=true`
//     let data = await axios.get(url);
//     console.log("receive", data.data.result, data.data, adr);
//     if (!data.data.success) {
//         return
//     }
//     let result = data.data.data;
//     let tran = await trans.getTransactionByType(userId, "USDT", "Deposit")
//     let trxInfo = await coinModel.getTrxInfo(userId);
//     for (let i = 0; i < result.length; i++) {
//         console.log("hash", result[i].transaction_id, result[i].value * 10 ** 18)
//         if (!tran.includes(result[i].transaction_id)) {
//             // let tObj = {}
//             // tObj.userId = userId;
//             // tObj.coinAmount = result[i].value / 10 ** 18;
//             // tObj.transactionType = "Deposit"
//             // let strans = await transService.addTransaction(userId, tObj);
//             // let upWallet = await walletModel.updateUserBal(userId, coinId, tObj.coinAmount);
//             let tObj = {}
//             tObj.txhash = result[i].transaction_id
//             tObj.userId = userId;
//             tObj.coinSymbol = "USDT";
//             tObj.transType = "Deposit"
//             tObj.subTransType = "Node Deposit"
//             tObj.quantity = result[i].value / 10 ** 6
//             tObj.amount = result[i].value / 10 ** 6
//             // tObj.coinSymbol = "INR"
//             tObj.status = "Completed"
//             tObj.chain = "TRC20"
//             let transRes = await trans.addTrans(tObj);
//             await coinModel.updateUsdBal(userId, tObj.amount);
//             // await wall.sendtrx("TDjCWo2rfgw3fyTLJZbWoagJoVE8EE29WA",trxInfo.base58adr,10*10**6,"D383E0579458066361AF23928A245B2A660BC45753841B0A3D3869AFAF44C72B")
//             // let update = await walletModal.updateSpotBalace(userId, coinId, tObj.amount)

//             console.log("yes yes", tObj)
//         }
//     }
//     // return trans

// }
// tronscan.transactions()

// ----------------------------
// Export tronscan
// ----------------------------
module.exports = tronscan;
