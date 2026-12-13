# GongZhu (拱猪) · Chinese Hearts

**L2 · Functional specification · Draft 2**

## 1. Product vision and scope

Design and build a complete playable game of GongZhu for one human and three independent computer opponents. Use your creative judgment for the theme, interactions, artwork, sound and animation. There are no partnerships in this version.

A newcomer should understand why a trick can be worth winning or avoiding. A seasoned player should face meaningful choices about exposing cards, surrendering the lead, collecting all hearts and interfering with a rival's plans. Match standings should matter when deciding how much risk to take.

- **Access.** Support desktop and mobile browsers without an account or installation. A local copy must support full matches, computer decisions, audio, visuals and replay offline.
- **Experience.** Provide a premium experience with animation and sound. With sound muted, players must still be able to follow the lead suit, legal plays, exposed cards, trick winners, captured scoring cards and cumulative standings. Explain how each deal score was calculated.
- **Opponent personality.** Let opponents express delight or disappointment at meaningful public outcomes, such as a scoring swing or a deal result. Keep reactions brief, proportionate and easy to understand without sound. Preserve reduced-motion preferences, turn clarity and pace. Never give away private information.
- **Human control.** Let the player learn the rules, review public moves and request optional intelligent suggestions with reasons for both exposure and card play. Advice never commits a decision. Allow a new match after the result.

### 1.1 Difficulty and fair play

Set Easy, Medium or Hard independently for each opponent before a match. Against three opponents of the same level over many matches, a newcomer should be competitive at Easy, a seasoned player should be evenly matched or slightly favored at Medium, and even a seasoned player should win only rarely at Hard. With four evenly matched players, an equal share of victories is 25%, counting shared wins fractionally. These are tuning goals. Choose the strategy freely.

Each seat may use its own hand, the rules, scores and public information available at that moment. Advice has the human's perspective. Never use hidden hands, pending exposure decisions, private replay data, deal seeds or future cards to choose a move. Never manipulate deals or outcomes. Computer players compete individually without sharing private information.

### 1.2 Reproducibility and automated play

- **Repeat a deal or match.** Generate or accept a match seed. The same version, seed, settings and deal number must reproduce the exact four hands. Preserve entering scores and opening leader when recreating a later deal. Different decisions may change the next leader and match length.
- **Replay.** Save complete histories locally for offline review after closing the browser. Preserve version, seed, settings, hands or reconstruction data, each seat's exposure choices including declines, all human and computer plays, trick winners, scoring breakdowns and match results. Replay recorded decisions in order without asking any strategy to choose again. Keep private records separate from public move history.
- **Simulate.** Allow a simulated player to make all human decisions, including exposure. Run a complete match without prompts under identical rules and information limits. Record which seats were simulated and produce a replayable history.

## 2. Complete game rules

### 2.1 Setup and deal

Start everyone at zero. Choose a positive score threshold T, default 1,000, and use it for both the positive and negative limits. Grand Collection is configurable and defaults **off**. Exposure defaults **on** and may be disabled. Keep settings fixed throughout the match.

Shuffle a standard 52-card pack without jokers for each deal. Deal all cards one at a time clockwise, 13 per player. There is no passing phase. Within each suit, 2 is lowest and ace highest. There is no trump suit. A deal consists of 13 tricks of four cards each.

### 2.2 Exposure (亮牌)

Before the opening lead, every player independently chooses any subset of the eligible cards they hold, including none. Keep all choices private until everyone commits. Then reveal the chosen cards and their holders simultaneously. An exposed card stays in its owner's hand until played. Its enhanced value applies to whoever captures it, even if that is a different player. Exposure resets each deal.

| Eligible card | Ordinary effect | Exposed effect |
|---|---|---|
| Q♠ · Pig (猪) | −100 | −200 |
| J♦ · Sheep (羊) | +100 | +200 |
| A♥ · Hearts | Standard heart values | Double every heart value, including the Full Hearts reward |
| 10♣ · Transformer (变压器) | Multiply subtotal by 2, or +50 alone | Multiply subtotal by 4, or +100 alone |

If exposure is disabled, all cards use ordinary values and no exposure restrictions apply.

### 2.3 Leading, following and capturing

1. In the first deal, the holder of 2♣ must lead it. In subsequent deals, the player who **captured Q♠** in the previous deal leads any legal card. This is the winner of the Pig trick, regardless of who held or exposed the Pig.
2. Play clockwise, one card per seat. Follow the led suit if possible. If void in that suit, discard any card. Scoring cards may be discarded even on the first trick. Hearts may be led without first being discarded.
3. **First lead restriction.** On the first trick led in a given suit, a holder of an exposed card of that suit must use another card of that suit if available. This applies to the leader as well as followers. A singleton exposed card may be played. Track this separately for each suit each deal. Off-suit discards do not count as leading that suit.
4. The highest card of the led suit wins all four cards. Off-suit cards cannot win. The winner leads the next trick. Reject illegal or out-of-turn actions without changing state. Score after the thirteenth trick.

For example, holding exposed Q♠ and 4♠, you must follow the first spade lead with 4♠. If Q♠ is your only spade, you must play it. If clubs are led and you hold no clubs, you may discard Q♠ even before spades have been led.

### 2.4 Heart values and Full Hearts (全红)

| Captured hearts | Ordinary points per card |
|---|---:|
| A♥ | −50 |
| K♥ | −40 |
| Q♥ | −30 |
| J♥ | −20 |
| 10♥ through 5♥ | −10 |
| 4♥, 3♥, 2♥ | 0 |

For fewer than 13 hearts, sum the captured values. **All 13 hearts** replace the entire heart penalty with +200. Double the resulting heart contribution if A♥ was exposed. Missing even one zero-point heart prevents Full Hearts.

### 2.5 Scoring order and special combinations

Calculate each player's score independently from captured cards. The scoring cards are the 13 hearts, Q♠, J♦ and 10♣. Ignore all other cards.

1. Determine the heart contribution under section 2.4.
2. **Grand Collection (大满贯).** If enabled and one player captures all 16 scoring cards, change the Pig from negative to positive, keeping its exposure multiplier. No separate bonus applies. With this setting off, the Pig remains negative.
3. Add the signed Pig and Sheep values, if captured, to the heart contribution.
4. Without 10♣, the subtotal is final. With 10♣ and any other scoring card, multiply the entire signed subtotal by 2 or by 4 if 10♣ was exposed. A zero subtotal stays zero.
5. **Single Transformer (单变).** If 10♣ is the only scoring card captured, award +50 or +100 if exposed instead of multiplying. Even 2♥ prevents this award. A player with no scoring cards scores zero.

| Captured scoring cards | Exposure and settings | Deal score |
|---|---|---:|
| 10♣ alone | 10♣ exposed | +100 |
| 10♣ and 2♥ | 10♣ exposed | 0 |
| All hearts except 2♥ | None | −200 |
| All hearts and 10♣ | A♥ and 10♣ exposed | +1,600 |
| Q♠ and 10♣ | Both exposed | −800 |
| All 16 | None, Grand Collection off | +400 |
| All 16 | None, Grand Collection on | +800 |
| All 16 | All four exposed, Grand Collection on | +3,200 |

### 2.6 Match ending

Add all four deal scores simultaneously. End the match if anyone reaches or exceeds +T or reaches or falls below −T. Otherwise start another deal. The highest cumulative score wins, including when a negative score triggered the end. All players tied for highest share victory. Resolve simultaneous crossings using the same final standings. Do not cap scores or stop mid-deal.
