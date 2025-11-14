# 🦊 Wallet FAQ - MetaMask UI Changes & Alternatives

## ❓ Common Questions

### Can I use Phantom Wallet?

**No, Phantom won't work for this project.**

**Why?**

- Phantom is designed for **Solana blockchain** (different technology)
- This project uses **Ethereum blockchain** (specifically Sepolia testnet)
- They're incompatible - like trying to use an iPhone charger with an Android

**What should I use instead?**

- ✅ **MetaMask** (Recommended) - [metamask.io](https://metamask.io)
- ✅ **Coinbase Wallet** (Alternative) - [coinbase.com/wallet](https://www.coinbase.com/wallet)
- ✅ **Rainbow Wallet** (Mobile-friendly) - [rainbow.me](https://rainbow.me)
- ✅ **Trust Wallet** (Multi-chain) - [trustwallet.com](https://trustwallet.com)

All of these support Ethereum networks!

---

### MetaMask UI Changed - Where's "Show Test Networks"?

**You're right! MetaMask updated their UI and removed/hid that toggle.**

**Don't worry - here are 2 easy solutions:**

#### Solution 1: Let Our App Do It Automatically ⚡ (Easiest!)

1. Open your admin dashboard
2. Click **"Connect MetaMask"** button
3. MetaMask will popup asking: "Allow this site to add a network?"
4. Click **"Approve"**
5. Then click **"Switch network"**
6. Done! You're on Sepolia! ✅

**This is the recommended method** - our code automatically adds Sepolia network when you connect your wallet!

#### Solution 2: Add Sepolia Manually 🔧

If automatic doesn't work:

1. **Open MetaMask** → Click extension icon
2. **Settings** → Click three dots (⋮) at top right → Select "Settings"
3. **Networks** → Left sidebar → Click "Networks"
4. **Add Network** → Click "Add a network" button
5. **Add Manually** → Click "Add a network manually" at bottom
6. **Enter Details:**
   ```
   Network Name: Sepolia
   RPC URL: https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161
   Chain ID: 11155111
   Currency Symbol: ETH
   Block Explorer: https://sepolia.etherscan.io
   ```
7. **Save** → Click "Save" button
8. **Switch** → Click network dropdown at top → Select "Sepolia"

---

### Why Did MetaMask Change Their UI?

MetaMask made test networks less prominent because:

- Many users accidentally used test networks thinking they were real
- They wanted to reduce confusion for new users
- Test networks are now added on-demand (like our app does!)

**The good news:** Our app handles this automatically now! 🎉

---

### I Already Have MetaMask - Will It Still Work?

**Yes! 100%**

Your existing MetaMask will work perfectly. Just:

1. Make sure it's updated to the latest version
2. Use our app's "Connect MetaMask" button to add Sepolia
3. Continue as normal!

---

### What If I Can't Find My Network Dropdown?

Look at the **very top** of your MetaMask:

- You'll see something like "Ethereum Mainnet" or "Sepolia"
- Click on that text to open the network dropdown
- Select "Sepolia" from the list

If Sepolia isn't in the list yet, use our app's Connect button or add it manually!

---

### Can I Use Mobile Wallets?

**Yes, but with limitations:**

**Mobile MetaMask:**

- ✅ Works great
- ✅ Has built-in browser (use that to open your app)
- ✅ Can scan QR codes to connect

**Coinbase Wallet Mobile:**

- ✅ Also works well
- ✅ Similar features to MetaMask mobile

**Desktop is recommended** for development/testing, but mobile works fine for demos!

---

### Other Ethereum Wallets That Work

These all support Ethereum Sepolia testnet:

| Wallet              | Platform        | Notes                               |
| ------------------- | --------------- | ----------------------------------- |
| **MetaMask**        | Browser, Mobile | Most popular, best docs             |
| **Coinbase Wallet** | Browser, Mobile | User-friendly, Coinbase integration |
| **Rainbow**         | Mobile, Browser | Beautiful UI, beginner-friendly     |
| **Trust Wallet**    | Mobile          | Multi-chain support                 |
| **Brave Wallet**    | Brave Browser   | Built into Brave browser            |
| **Frame**           | Desktop         | Privacy-focused                     |

**Don't work:**

- ❌ Phantom (Solana only)
- ❌ Ledger Live (needs hardware wallet)
- ❌ Exodus (limited Web3 support)

---

## 🎯 Recommended Setup for Your Demo

**Best choice for beginners:**

1. **Browser:** Chrome or Brave
2. **Wallet:** MetaMask extension
3. **Network:** Sepolia (added automatically by our app)
4. **Test ETH:** Get from sepoliafaucet.com

**Why this combo?**

- ✅ Most documentation available
- ✅ Easiest to troubleshoot
- ✅ Best compatibility
- ✅ Your teacher probably knows MetaMask

---

## 🚨 Quick Troubleshooting

### Problem: "Wrong network" error

**Solution:** Click network dropdown → Select "Sepolia"

### Problem: Can't connect wallet

**Solution:**

1. Refresh page
2. Make sure MetaMask is unlocked
3. Try "Connect MetaMask" button again

### Problem: Network addition popup doesn't appear

**Solution:** Use Manual method (detailed above)

### Problem: Still showing "Ethereum Mainnet"

**Solution:** You need to manually switch to Sepolia in the dropdown

---

## 📞 Still Need Help?

1. **Check your MetaMask version:**
   - Settings → About → Version should be 11.0+ or higher
2. **Try a different browser:**

   - Sometimes Chrome works better than Firefox, or vice versa

3. **Reinstall MetaMask:**

   - Remove extension
   - Clear browser cache
   - Reinstall fresh
   - Import wallet using your 12-word phrase

4. **Use alternative wallet:**
   - Try Coinbase Wallet if MetaMask isn't working

---

## ✅ Final Checklist Before Demo

- [ ] MetaMask (or alternative) installed
- [ ] Wallet unlocked and open
- [ ] Network shows "Sepolia" at top
- [ ] Have at least 0.1 test ETH in wallet
- [ ] Contract deployed and address updated in code
- [ ] Tested "Connect MetaMask" button works
- [ ] Can verify a test document successfully

---

**Remember:** The blockchain integration is the impressive part of your project! Make sure it works smoothly before your demo. Test it at least once completely. 🎉

Good luck! 🍀
