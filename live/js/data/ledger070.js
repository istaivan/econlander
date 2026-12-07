/**
 * live/js/data/ledger070.js — the five new Ledger wings.
 *
 * Forty CONCEPTS-shaped rows: eight per v0.70 era, one for each wing slot the
 * design names — instrument, venue, counterparty, hazard, doctrine, artifact,
 * failure, lesson. `id` is namespaced by era; `key` stays short so the graph's
 * shared-key adjacency can still join ideas. `era` lets systems/ledger.js file
 * the row without guessing from the id.
 *
 * The 1,176 cross-references are not stored here. They are derived from shared
 * field, key and era by the ledger resolver; this file only supplies the nodes.
 * Definitions are college-level, `deep` is graduate-level, and `play` names the
 * mechanic the row actually changes.
 */

export const LEDGER_070 = [
  // ── Phrygia, 700 BC — value before coin ───────────────────────────────────
  {
    id: 'phrygia700bc_silver_by_weight', era: 'phrygia700bc', key: 'silver_by_weight',
    term: 'Silver by Weight: The Mina and the Shekel', field: 'Monetary history',
    src: 'Herodotus, Histories 1.14–15; Assyrian royal inscriptions; Gordion excavation reports',
    def: 'Before coin, silver changed hands by weight. A mina was sixty shekels; the palace seal and the balance certified the metal, not a face. A merchant who accepted a cut piece was trusting the scale and the seal, and the scale was the state’s.',
    deep: 'Assyrian caravan records show silver and tin moving against textiles and livestock under a weight standard that outlived any one kingdom. The seal is the first audit: it attests a quantity the buyer cannot easily verify. Coin later folds weight, purity and issuer into one portable token, which is why the Lydian innovation is a cost reduction in trust rather than an invention of money.',
    play: 'Cargo pads carry weighed silver. A short weight is a hostile, not a discount; the balance must read true before the vault opens.',
  },
  {
    id: 'phrygia700bc_royal_granary', era: 'phrygia700bc', key: 'royal_granary',
    term: 'The Royal Granary as Bank', field: 'Economic history',
    src: 'Gordion excavation reports (Young); Herodotus, Histories 1.14; Assyrian tribute lists',
    def: 'The palace took grain, wool and flax in tribute and stored them against drought and war. Storage is insurance: the surplus is released when the harvest fails, and the release is a political act. The granary is the first balance sheet with a sovereign behind it.',
    deep: 'A buffer stock is a public good with a carrying cost. It smooths consumption, but it also finances the court and the army, so the same stock is both insurance and fiscal capacity. The distinction matters when the harvest fails twice: the second release is a transfer, not insurance, and the granary’s credibility is the collateral.',
    play: 'Granary pads refill fuel only while the seal is intact. A raided granary is an empty tank at the worst moment.',
  },
  {
    id: 'phrygia700bc_caravan_advance', era: 'phrygia700bc', key: 'caravan_advance',
    term: 'The Caravan Advance', field: 'Financial intermediation',
    src: 'Assyrian merchant archives (Kanesh); Herodotus, Histories 1.76; Gordion finds',
    def: 'A merchant advances goods to a caravan agent and is repaid at the far market. The agent’s share is the return for travel and risk; the merchant’s share is the return for capital. Family and reputation enforce the contract where no court can reach.',
    deep: 'This is the commenda in embryo: capital on one side, labor and travel on the other, profit split by agreement. The agent is not an employee and not a borrower; the contract is a partnership in a single voyage. Repeated play, not law, supplies the enforcement, which is why merchant diasporas are the first credit bureaus.',
    play: 'A client advances cargo. The return is uncertain until the far pad lands; abandon the route and the advance is a loss.',
  },
  {
    id: 'phrygia700bc_cimmerian_raid', era: 'phrygia700bc', key: 'cimmerian_raid',
    term: 'The Cimmerian Raid', field: 'Risk management',
    src: 'Herodotus, Histories 1.15–16; Assyrian letters on the Cimmerians; Gordion destruction layer',
    def: 'Mobile raiders destroy fixed capital: fields, granaries, workshops. There is no insurance market, only dispersal. The household that survives is the one whose wealth can move before the riders arrive.',
    deep: 'Political risk is non-diversifiable when the state is the only enforcer. A portfolio of land and buildings is a bet on the sovereign; portable silver, livestock and people are the hedge. The Cimmerian destruction of Gordion around 696 BC is the historical case: a rich, fixed capital stock removed in one season.',
    play: 'The road hazard arrives in waves. Carrying capacity buys survival; speed buys the gap.',
  },
  {
    id: 'phrygia700bc_tribute_reciprocity', era: 'phrygia700bc', key: 'tribute_reciprocity',
    term: 'Tribute and Reciprocity', field: 'Political economy',
    src: 'Herodotus, Histories 1.14; Assyrian royal inscriptions; Polanyi, The Livelihood of Man',
    def: 'Subject towns pay tribute in kind; the palace redistributes grain, cloth and protection. The payment is a tax and a gift at once. Legitimacy is bought with a visible surplus, and the feast is the receipt.',
    deep: 'Redistribution is not a market failure; it is a different allocation rule with its own information problem. The palace must know who harvested what, which requires cadastral records and trusted officials. The same records make the tax farm possible, and the tax farm is where redistribution becomes extraction.',
    play: 'The quota must be met before the vault opens. Pay in grain and the court blesses the lane; pay late and the lane closes.',
  },
  {
    id: 'phrygia700bc_gordian_knot', era: 'phrygia700bc', key: 'gordian_knot',
    term: 'The Gordian Knot', field: 'Contract theory',
    src: 'Arrian, Anabasis 2.3; Plutarch, Life of Alexander 18; Gordion traditions',
    def: 'A knot no one can untie is a pledge that only a new sovereign can cut. The claim is not the rope; it is the succession. Whoever cuts it inherits the obligation and the right to enforce it.',
    deep: 'A commitment device is valuable only if the committer cannot undo it cheaply. The knot binds the heir as much as the debtor, which is why the cut is a restructuring rather than a default. Sovereign succession is the oldest rollover risk: the new king can refuse the old king’s debts, and the knot makes refusal legible.',
    play: 'A sealed claim can be cut for an immediate score burst or left to accrue interest. Cutting it ends the lien and starts the legend.',
  },
  {
    id: 'phrygia700bc_gordion_fall', era: 'phrygia700bc', key: 'gordion_fall',
    term: 'The Fall of Gordion', field: 'Financial stability',
    src: 'Herodotus, Histories 1.15–16; Gordion destruction layer (Young); Assyrian chronology',
    def: 'Around 696 BC the Cimmerians sack Gordion. The palace economy ends in a season; the fixed capital is destroyed and the treasury is dispersed. A city cannot diversify its way out of a single dominant risk.',
    deep: 'The failure is not a bad bet but a missing hedge. Without a lender of last resort or a reinsurance market, the only response to a correlated shock is flight. The archaeological layer is the balance sheet: ash, abandoned storerooms, and a court that no longer collects.',
    play: 'The final wave destroys unbanked cargo. Land, bank, and relaunch; the city is not coming back this run.',
  },
  {
    id: 'phrygia700bc_portable_wealth', era: 'phrygia700bc', key: 'portable_wealth',
    term: 'Portable Wealth', field: 'Economic anthropology',
    src: 'Herodotus, Histories 1.94; Gordion grave goods; Assyrian deportation records',
    def: 'When the city is unsafe, value moves into silver, livestock and people. Immobile wealth is a hostage; portable wealth is a ticket. The choice of store is a forecast about the next ten years.',
    deep: 'Liquidity is not one thing; it is the probability of selling without a discount. In a raid economy, the discount on land goes to one hundred percent while silver holds. The portfolio of the stateless is a lesson in asset-liability matching under a regime break.',
    play: 'Bank coins for a multiplier or carry them for mobility. Carried coins slow the ship; banked coins die with the vault.',
  },

  // ── Sardis, 550 BC — the state’s face on the metal ────────────────────────
  {
    id: 'sardis550bc_croeseid', era: 'sardis550bc', key: 'croeseid',
    term: 'The Croeseid: Gold and Silver Coin', field: 'Monetary history',
    src: 'Herodotus, Histories 1.50–56, 1.94; Kraay, Archaic and Classical Greek Coins; BMC Lydia',
    def: 'Croesus issues a gold stater and a silver siglos, each stamped with the state’s type. The stamp certifies weight and purity, so the coin can circulate by tale rather than by scale. The state’s face is the first brand in monetary history.',
    deep: 'Coinage lowers the cost of verifying metal, but it also creates seigniorage: the difference between the metal’s market value and the coin’s legal value. The Lydian innovation is therefore a fiscal technology as much as a commercial one, and the mint becomes an instrument of policy.',
    play: 'Coin plates are stamped with the era’s mark. A clipped or unstamped coin is a hazard; the vault only takes the state’s face.',
  },
  {
    id: 'sardis550bc_touchstone', era: 'sardis550bc', key: 'touchstone',
    term: 'The Touchstone', field: 'Market microstructure',
    src: 'Theophrastus, On Stones 45–47; Pliny, Natural History 33.43; Sardis finds',
    def: 'The Lydian stone, a fine-grained basanite, tests gold alloys by the colour of the streak it leaves. The assayer compares the streak with a known series. Information about quality is produced before the trade, not after.',
    deep: 'A touchstone is a screening technology: it separates good from bad metal at low cost, which widens the market for good metal. The same logic underlies credit ratings, assays and audits. The stone is also the origin of the phrase “touchstone” for any test of authenticity.',
    play: 'Touchstone pads reveal the true alloy before banking. Skip the test and a plated hazard passes for gold.',
  },
  {
    id: 'sardis550bc_royal_mint', era: 'sardis550bc', key: 'royal_mint',
    term: 'The Royal Mint', field: 'Institutional',
    src: 'Herodotus, Histories 1.94; Kraay, Archaic and Classical Greek Coins; Sardis excavation reports',
    def: 'The mint buys bullion and returns coin, keeping a fee. Minting is a state monopoly because the stamp is a promise only the state can make credible. The fee is the price of liquidity and the first monetary revenue.',
    deep: 'Seigniorage is a tax on money holding, and its incidence falls on those who hold the coin between issue and spend. A mint that debases earns more in the short run and destroys the stamp’s credibility in the long run. The trade-off is the fiscal theory of the price level in miniature.',
    play: 'The mint is a venue. The spread between bullion and coin is the house edge; the audit is the run.',
  },
  {
    id: 'sardis550bc_bimetallism', era: 'sardis550bc', key: 'bimetallism',
    term: 'Gold and Silver at a Legal Ratio', field: 'Monetary theory',
    src: 'Herodotus, Histories 1.50; Aristotle, Politics 1.9; Kraay, Archaic and Classical Greek Coins',
    def: 'Two metals circulate at a legal ratio. If the market ratio moves, the undervalued metal leaves circulation and the overvalued metal arrives. The legal ratio is a promise the market can test every day.',
    deep: 'Lydia’s electrum is a natural gold-silver alloy; refining it into separate gold and silver coins makes the ratio explicit. Bimetallism is stable only while the mint is willing to exchange at the legal ratio. Gresham’s law is the arbitrage that enforces the market’s view.',
    play: 'Two coin streams, one legal ratio. When the tape diverges, the cheap metal floods the vault and the dear metal disappears.',
  },
  {
    id: 'sardis550bc_oracle_hedge', era: 'sardis550bc', key: 'oracle_hedge',
    term: 'The Oracle’s Hedge', field: 'Information economics',
    src: 'Herodotus, Histories 1.53–56; Plutarch, Life of Croesus; Delphi traditions',
    def: 'Croesus asks whether to attack Persia. The oracle says that if he marches, a great empire will fall. The forecast is true under both outcomes; the buyer supplies the interpretation. Ambiguity is sold as certainty.',
    deep: 'An unfalsifiable forecast has no expected value, only a narrative value. The oracle’s fee is paid before the outcome, which is the correct order for a seller of information who cannot be sued. Modern equivalents are ratings, research and any projection whose error is attributed to events.',
    play: 'An event offers a vague tip. The payoff depends on which empire falls; read the tape, not the prophecy.',
  },
  {
    id: 'sardis550bc_satrapy', era: 'sardis550bc', key: 'satrapy',
    term: 'The Satrapy Ledger', field: 'Political economy',
    src: 'Herodotus, Histories 1.153–160; Persian administrative tablets; Sardis excavation reports',
    def: 'After 546 BC Persia keeps Sardis as a satrapal treasury and mint. Local elites collect tribute and remit it upward. The satrap is a tax farmer, a mint master and a governor at once.',
    deep: 'Imperial fiscal intermediation solves a monitoring problem: the center cannot see every harvest, so it buys local knowledge with a share of the take. The arrangement is efficient until the intermediary’s interest diverges from the center’s. Every empire rediscovers the principal-agent problem in its provinces.',
    play: 'Remit tribute before the Persian auditor arrives. A short remittance buys a lane and a later inspection.',
  },
  {
    id: 'sardis550bc_alloy_gap', era: 'sardis550bc', key: 'alloy_gap',
    term: 'The Alloy Gap', field: 'Monetary economics',
    src: 'Theophrastus, On Stones; Pliny, Natural History 33; surviving Lydian electrum staters',
    def: 'Electrum’s gold content varies from issue to issue. A mint that shaves the alloy spends more than it promises; a counterfeiter does the same without the stamp. The gap between face and metal is a hidden tax.',
    deep: 'Debasement is attractive because its incidence is diffuse and its revenue is immediate. The cost arrives when the stamp loses credibility and coin circulates by weight again. The historical arc from electrum to refined gold and silver is a long fight against the alloy gap.',
    play: 'Paper hazards carry a hidden alloy. Assay before banking; the face value is not the metal value.',
  },
  {
    id: 'sardis550bc_coin_as_claim', era: 'sardis550bc', key: 'coin_as_claim',
    term: 'Coin as a Claim', field: 'Finance',
    src: 'Aristotle, Politics 1.9–10; Herodotus, Histories 1.94; Menger, On the Origins of Money',
    def: 'A coin is a bearer claim on the mint’s stock and on the state’s acceptance. Its value rests on redeemability, tax acceptance and the credibility of the stamp. The metal is the collateral; the state is the issuer.',
    deep: 'Metallism says the coin is worth its metal; chartalism says it is worth what the state accepts in tax. The Lydian coin sits between the two: a weighed piece of precious metal whose stamp lowers verification cost. Modern fiat money keeps the stamp and drops the collateral, which makes the issuer’s credibility the whole asset.',
    play: 'Coins can be redeemed at the mint for a fee or held for a premium. The choice is a bet on the state’s next decree.',
  },

  // ── New York, 1869 — two moneys, one corner ───────────────────────────────
  {
    id: 'newyork1869_gold_premium', era: 'newyork1869', key: 'gold_premium',
    term: 'The Gold Premium', field: 'Monetary history',
    src: 'Friedman & Schwartz, A Monetary History of the United States; U.S. Treasury reports, 1869; Medbery, Men and Mysteries of Wall Street',
    def: 'Greenbacks and gold dollars circulate side by side, and gold trades at a floating premium in paper. The premium is the price of settlement in the money the world accepts. Every import, bond coupon and customs duty is priced off it.',
    deep: 'The greenback era is a natural experiment in fiat and commodity money at once. The premium embeds expectations of resumption, war finance and the balance of payments. It is also the most liquid speculative asset in the country, which is why a corner in gold is a corner in the price of everything.',
    play: 'Two tapes, one premium. Bank in paper for volume or gold for settlement; the spread is the era’s signature hazard.',
  },
  {
    id: 'newyork1869_gold_room', era: 'newyork1869', key: 'gold_room',
    term: 'The Gold Room', field: 'Market microstructure',
    src: 'New York Gold Exchange records; Medbery, Men and Mysteries of Wall Street; Adams, The Gold Corner',
    def: 'The New York Gold Exchange is a members’ auction where gold is bought for cash and future delivery. The room clears the premium; the telegraph carries it to every bank in the country. The floor is the market’s single point of price discovery.',
    deep: 'A continuous auction concentrates liquidity and information in one place, which lowers spreads and raises the value of a seat. The clearing house mutates the counterparty risk: members settle net, so a default is shared. The Gold Room is the ancestor of the modern exchange floor and its clearing mandate.',
    play: 'The venue’s floor is the only place the premium clears. Off-floor trades are legal but priced at a discount.',
  },
  {
    id: 'newyork1869_the_corner', era: 'newyork1869', key: 'the_corner',
    term: 'The Corner', field: 'Speculation',
    src: 'Adams, The Gold Corner (1869); Medbery, Men and Mysteries of Wall Street; Treasury correspondence',
    def: 'A corner buys the available float and borrows the supply, so short sellers must settle at the corner’s price. The squeeze is a bet on the shorts’ need to deliver, not on the asset’s value. It fails when a large holder sells into it.',
    deep: 'A corner is a temporary monopoly in the borrowed asset. Its profitability depends on the cost of carrying the float and the shorts’ inability to find substitutes. The Treasury’s gold is the ultimate substitute, which is why the 1869 corner broke on a government sale rather than on a change of sentiment.',
    play: 'The squeeze meter rises until the Treasury acts. Hold the float too long and the rescue becomes the crash.',
  },
  {
    id: 'newyork1869_gresham', era: 'newyork1869', key: 'gresham1869',
    term: 'Gresham’s Law in Reverse', field: 'Monetary theory',
    src: 'Gresham’s letter to Elizabeth I (1558); Friedman & Schwartz, A Monetary History; Fetter, History of American Monetary Theory',
    def: 'Bad money drives out good when both are legal tender at a fixed ratio. In 1869 the fixed ratio is absent: gold floats at a premium, so gold is hoarded and greenbacks circulate for everyday use. The law runs in reverse when the exchange rate is free.',
    deep: 'Gresham’s law is an arbitrage theorem, not a moral one. It requires a binding legal ratio and two monies of different market value. When the ratio floats, the cheaper money still dominates small transactions, but the dear money becomes an investment asset rather than a circulating medium.',
    play: 'Spend the paper, keep the gold. The hoard is a call option on resumption; the wallet is the working balance.',
  },
  {
    id: 'newyork1869_erie', era: 'newyork1869', key: 'erie',
    term: 'The Erie War', field: 'Corporate finance',
    src: 'Adams, Chapters of Erie; Fisk’s testimony; New York court records, 1868–69',
    def: 'Gould and Fisk defend Erie against Cornelius Vanderbilt by issuing convertible bonds to allies. The stock is diluted, the raider’s stake is watered, and the courts are asked to decide which issuance is valid. The security is a weapon.',
    deep: 'The Erie War is the first modern proxy and issuance defense. It exploits the gap between ownership and control: the board can issue claims faster than the raider can buy them. Disclosure law and the SEC are the long response to this gap.',
    play: 'Dilute the raider’s stake by issuing paper. The move buys time and costs credibility.',
  },
  {
    id: 'newyork1869_ticker', era: 'newyork1869', key: 'ticker',
    term: 'The Ticker', field: 'Information economics',
    src: 'Calahan’s stock ticker patents (1867–69); New York Stock Exchange records; Preda, Framing Finance',
    def: 'The stock ticker prints trades on a paper tape in every brokerage. The gold indicator does the same for the premium. Prices travel faster than the mail, and the lag between the floor and the country becomes a source of profit.',
    deep: 'Information technology does not abolish asymmetry; it relocates it. The ticker narrows the gap between the exchange and the broker, but the broker still sees the tape before the customer. Market microstructure is the study of who sees what, when.',
    play: 'The ticker gives a short-lived tip. Act before the lag closes; the tape is a perishable asset.',
  },
  {
    id: 'newyork1869_black_friday', era: 'newyork1869', key: 'black_friday',
    term: 'Black Friday, 1869', field: 'Financial stability',
    src: 'U.S. Treasury records, September 1869; Adams, The Gold Corner; contemporary New York press',
    def: 'On 24 September 1869 gold peaks near 162, the Treasury announces a $4 million sale, and the corner breaks. Gold closes near 133; many brokers are ruined. The government discovers that it is the lender of last resort in the gold market.',
    deep: 'The intervention is fiscal policy and market plumbing at once. Selling Treasury gold is a open-market operation before the Federal Reserve exists. The episode establishes the principle that a corner in the settlement asset is a systemic event, not a private gamble.',
    play: 'The final wave is the Treasury sale. Land before the collapse; the rescue is the hazard.',
  },
  {
    id: 'newyork1869_railroads', era: 'newyork1869', key: 'railroads',
    term: 'Railroads and Reconstruction', field: 'Economic history',
    src: 'Transcontinental Railroad records, 1869; Fogel, Railroads and American Economic Growth; U.S. census',
    def: 'The transcontinental railroad is completed in May 1869, financed by debt and land grants. The track lowers freight costs and ties the interior to New York’s money market. The same debt makes the panic of 1873 a railroad bankruptcy cascade.',
    deep: 'Infrastructure is a long-duration asset funded by short-duration liabilities, the classic maturity mismatch. The land grant is a subsidy that converts public domain into private collateral. When the traffic forecast fails, the collateral is worth less than the debt.',
    play: 'Railroad bonds pay a coupon, but the track is long. The era’s final wave is a refinancing, not a crash.',
  },

  // ── New York, 1986 — leverage as a business model ─────────────────────────
  {
    id: 'newyork1986_junk_bond', era: 'newyork1986', key: 'junk_bond',
    term: 'The Junk Bond', field: 'Corporate finance',
    src: 'Bruck, The Predators’ Ball; Drexel Burnham Lambert offerings; Altman, Default Risk',
    def: 'A below-investment-grade bond funds a leveraged buyout or a growth company. The high yield compensates default risk, illiquidity and the borrower’s lack of a rating. The market’s size is a statement about who is willing to bear credit risk.',
    deep: 'High yield is not a fixed category; it is a price. The 1980s market widened the set of firms that could borrow, which changed the market for corporate control. Default rates are cyclical, and the compensation for illiquidity is hard to measure until the market closes.',
    play: 'High-yield cargo pays more but can default. The rating is a forecast, not a guarantee.',
  },
  {
    id: 'newyork1986_lbo', era: 'newyork1986', key: 'lbo',
    term: 'The Leveraged Buyout', field: 'Financial intermediation',
    src: 'Jensen, “Agency Costs of Free Cash Flow” (1986); Bruck, The Predators’ Ball; SEC filings',
    def: 'A raider buys a company with debt secured by its cash flows. Equity is a thin slice; the debt is the discipline. The target’s assets are the collateral, and the target’s cash flow is the repayment source.',
    deep: 'Jensen’s argument is that debt commits managers to pay out cash, reducing the agency cost of free cash flow. The counterargument is that debt also makes the firm fragile in a recession. The 1980s evidence is mixed, which is why the debate survives.',
    play: 'The ship is the target; leverage raises speed and fragility. A thin hull is a high yield.',
  },
  {
    id: 'newyork1986_boesky', era: 'newyork1986', key: 'boesky',
    term: 'The Arbitrageur', field: 'Speculation',
    src: 'SEC v. Boesky (1986); Stewart, Den of Thieves; Bruck, The Predators’ Ball',
    def: 'Risk arbitrage buys the target after a merger is announced and sells the acquirer. The return is the spread between the offer and the market. Inside information shortcuts the wait and converts the spread into a certainty.',
    deep: 'Arbitrage is socially useful when it prices the deal’s probability; it is corrosive when the probability is leaked. Boesky’s 1986 plea is the boundary case. The line between research and insider trading is the source of the information, not the quality of the analysis.',
    play: 'A tipped merger pays instantly but draws the auditor. The clean spread is smaller and slower.',
  },
  {
    id: 'newyork1986_shareholder_value', era: 'newyork1986', key: 'shareholder_value',
    term: 'Shareholder Value', field: 'History of thought',
    src: 'Jensen & Meckling, “Theory of the Firm” (1976); Friedman, “The Social Responsibility of Business” (1970); Bruck',
    def: 'The doctrine that the stock price is the objective and managers are agents of the shareholders. It justifies takeovers, buybacks and debt. The firm becomes a portfolio of cash flows rather than a community of stakeholders.',
    deep: 'Agency theory supplies the analytic frame: separation of ownership and control creates monitoring costs. Shareholder value is an answer to those costs, but it assumes the price is an adequate summary of the future. When the price is distorted by leverage or accounting, the doctrine amplifies the distortion.',
    play: 'Every decision moves the share price, and the board watches. The stock is the scoreboard and the constraint.',
  },
  {
    id: 'newyork1986_sl_crisis', era: 'newyork1986', key: 'sl_crisis',
    term: 'The Savings and Loan', field: 'Banking',
    src: 'FDIC, History of the Eighties (1997); U.S. GAO reports; Kane, The S&L Insurance Mess',
    def: 'Deregulated thrifts lend long on fixed-rate mortgages and borrow short at market rates. When rates rise, the spread inverts and the thrift’s capital evaporates. Deposit insurance keeps the deposits coming while the losses accumulate.',
    deep: 'The S&L crisis is a textbook moral hazard: insured deposits plus risky assets plus delayed closure equals a transfer from the insurance fund to the owners. The regulator’s forbearance is the subsidy. The cleanup cost is the measure of the delay.',
    play: 'The yield curve is the hazard. A steep inversion sinks the thrift; the insurer pays the depositors, not the owners.',
  },
  {
    id: 'newyork1986_proxy_fight', era: 'newyork1986', key: 'proxy_fight',
    term: 'The Proxy Fight', field: 'Law and economics',
    src: 'SEC proxy rules; Delaware Chancery cases; Bruck, The Predators’ Ball',
    def: 'A raider solicits proxies to replace the board. The vote is a market for control, and the proxy statement is the disclosure document. The incumbent’s defense is the staggered board and the poison pill.',
    deep: 'Corporate control is a bundle of rights: to elect, to sell, to sue. The proxy contest prices those rights. Delaware’s default rules let the board defend, which shifts the contest from the shareholders to the courts.',
    play: 'Collect proxy cards before the annual meeting. The board can delay, but not forever.',
  },
  {
    id: 'newyork1986_crash_1987', era: 'newyork1986', key: 'crash_1987',
    term: 'The 1987 Break', field: 'Financial stability',
    src: 'Brady Commission Report (1988); Federal Reserve records; Shiller, Investor Behavior',
    def: 'On 19 October 1987 the Dow falls 22.6% in a day. Portfolio insurance and margin calls amplify the decline; the Fed’s liquidity injection stops the spiral. The crash is a liquidity event, not a fundamental repricing in one day.',
    deep: 'Program trading and portfolio insurance create a feedback loop: as prices fall, the insurance sells futures, which pushes prices lower. The Fed’s response establishes the “Greenspan put” precedent. The lesson is that mechanical rules can be destabilizing when everyone uses them.',
    play: 'The final wave gaps down. Cash is a position; the rescue arrives after the margin call.',
  },
  {
    id: 'newyork1986_network', era: 'newyork1986', key: 'network1986',
    term: 'The Street as a Network', field: 'Economic sociology',
    src: 'Granovetter, “Economic Action and Social Structure” (1985); Baker, “The Social Structure of a National Securities Market” (1984)',
    def: 'Deals move through relationships, not only prices. The network carries information, favors and reputations. A trader’s position is also a set of obligations; the market is embedded in social structure.',
    deep: 'Embeddedness explains why markets need trust even when contracts are enforceable. The network lowers search costs and raises the cost of defection. It also concentrates risk: when the network is the market, a breach is a contagion.',
    play: 'A favor opens a lane; a grudge closes it. The tape is not the only information channel.',
  },

  // ── Houston, 2001 — complexity as a credit event ──────────────────────────
  {
    id: 'houston2001_gas_swap', era: 'houston2001', key: 'gas_swap',
    term: 'The Gas Swap', field: 'Derivatives',
    src: 'Enron 10-K filings; Energy Derivatives literature; FERC filings',
    def: 'A contract for differences on natural gas pays the difference between a fixed strike and a floating index. No molecules need move; the swap transfers price risk. The counterparty’s credit is the real collateral.',
    deep: 'Energy derivatives turn a physical commodity into a financial claim. The swap’s value depends on the index’s integrity and the counterparty’s solvency. When both are questioned, the contract’s mark becomes a guess.',
    play: 'The swap pays when the tape diverges from the strike. The counterparty can fail before the settlement.',
  },
  {
    id: 'houston2001_enron_online', era: 'houston2001', key: 'enron_online',
    term: 'The Trading Floor as a Protocol', field: 'Market microstructure',
    src: 'Enron annual reports; EnronOnline documentation; McLean & Elkind, The Smartest Guys in the Room',
    def: 'EnronOnline quotes firm two-way prices on hundreds of contracts. The platform is the exchange, the market maker and the clearing layer at once. The screen replaces the pit and the voice broker.',
    deep: 'Electronic market making centralizes liquidity in a single firm’s balance sheet. That is efficient while the firm is solvent and systemic when it is not. The platform is a single point of failure disguised as a marketplace.',
    play: 'The screen quotes both sides. Hit the bid or lift the offer; the house is the counterparty.',
  },
  {
    id: 'houston2001_mark_to_market', era: 'houston2001', key: 'mark_to_market',
    term: 'Mark-to-Market', field: 'Information economics',
    src: 'FAS 133; Enron 10-K filings; Powers Report (2002)',
    def: 'Contracts are valued at model prices each day, and the change is reported as profit before cash is received. The model is the accounting. When the inputs are unobservable, the mark is an opinion.',
    deep: 'Fair value accounting improves relevance and reduces reliability. The trade-off is acute for long-dated energy contracts, where the model’s assumptions dominate the value. The SPEs moved the unreliable marks off the balance sheet, which is the accounting version of hiding the risk.',
    play: 'Paper profits unlock credit until the model is questioned. The mark is a promise; the cash is the proof.',
  },
  {
    id: 'houston2001_spe', era: 'houston2001', key: 'spe',
    term: 'The Special Purpose Entity', field: 'Financial intermediation',
    src: 'Powers Report (2002); Enron 10-K filings; FASB consolidation rules',
    def: 'A bankruptcy-remote vehicle holds assets and debt outside the parent’s balance sheet. The parent may guarantee the vehicle’s obligations without consolidating it. The structure is legal; the disclosure is the question.',
    deep: 'Securitization and SPEs allocate risk to the investors best able to bear it. They also create transparency gaps: the parent’s true leverage is the sum of its guarantees, not its reported debt. The Raptor vehicles are the case study in the gap.',
    play: 'Off-balance cargo is invisible until the auditor finds it. The guarantee is a contingent claim on the parent.',
  },
  {
    id: 'houston2001_auditor', era: 'houston2001', key: 'auditor',
    term: 'The Auditor’s Conflict', field: 'Information economics',
    src: 'Powers Report (2002); SEC Andersen proceedings; SOX legislative history',
    def: 'The audit firm certifies the accounts and sells consulting to the same client. Independence is a price, and the consulting fee can exceed the audit fee. The auditor is the market’s information gatekeeper and a paid adviser at once.',
    deep: 'The self-review threat is structural, not personal: an auditor who designs the structure is poorly placed to challenge it. The Sarbanes-Oxley answer is to separate the services and rotate the partner. The conflict is never eliminated, only priced and disclosed.',
    play: 'The auditor can bless or break the tape. Pay for the blessing and the scrutiny rises.',
  },
  {
    id: 'houston2001_california', era: 'houston2001', key: 'california',
    term: 'The California Power Market', field: 'Regulation',
    src: 'FERC California report (2001); California ISO records; Joskow, “California’s Electricity Crisis”',
    def: 'Wholesale electricity is deregulated while retail prices are capped. When scarcity arrives, the wholesale price spikes and the utilities absorb the difference. The design separates the price signal from the payer.',
    deep: 'Electricity is non-storable and demand is inelastic, so a small supply shortfall produces a large price spike. Market power and gaming are hard to distinguish from scarcity. The crisis is a design failure, not a weather event alone.',
    play: 'The grid’s load is the clock; price spikes are the hazard. The cap protects the customer and bankrupts the utility.',
  },
  {
    id: 'houston2001_enron_fall', era: 'houston2001', key: 'enron_fall',
    term: 'The Enron Bankruptcy', field: 'Financial stability',
    src: 'Enron bankruptcy filing, 2 December 2001; Powers Report (2002); McLean & Elkind',
    def: 'On 2 December 2001 Enron files the largest US bankruptcy to that date. Equity is wiped out, pensions are hit, and the auditor collapses. The failure is a credit event that travels through counterparties and employees.',
    deep: 'Enron is a case in correlated counterparty risk: the trading platform, the debt and the pension all depend on the same firm. Diversification within the firm is not diversification. The systemic lesson is that opacity in a large counterparty is a public bad.',
    play: 'The final wave is the credit event. Land before the gate closes; the equity is already gone.',
  },
  {
    id: 'houston2001_complexity_risk', era: 'houston2001', key: 'complexity_risk',
    term: 'Complexity as Risk', field: 'Risk management',
    src: 'Powers Report (2002); Bookstaber, A Demon of Our Own Design; Knight, Risk, Uncertainty and Profit',
    def: 'Structures that are hard to value are hard to hedge. Opacity is a risk factor: the holder cannot know the exposure, and the counterparty cannot price it. Complexity shifts risk from the model to the balance sheet.',
    deep: 'Knight’s distinction between measurable risk and unmeasurable uncertainty is the point. A model can price a known distribution; it cannot price the possibility that the model is wrong. The prudent response is a margin of safety and a limit on complexity, not a better model.',
    play: 'The fog hides the true hazard. Fly by instruments, keep a reserve, and distrust a mark you cannot explain.',
  },
];

/** Eight rows per era, in wing order (instrument → lesson). */
export const LEDGER_070_BY_ERA = LEDGER_070.reduce((acc, row) => {
  (acc[row.era] = acc[row.era] || []).push(row);
  return acc;
}, {});

export const LEDGER_070_WINGS = [
  'phrygia700bc', 'sardis550bc', 'newyork1869', 'newyork1986', 'houston2001',
];
