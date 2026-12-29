-- Isolated preview D1 only. Never apply to the shared accounts/events database.
CREATE TABLE IF NOT EXISTS shop_sample (
  day TEXT NOT NULL,
  sid TEXT NOT NULL,
  doc TEXT NOT NULL,
  seq INTEGER NOT NULL,
  minute INTEGER NOT NULL,
  kind TEXT NOT NULL,
  page TEXT NOT NULL,
  lang TEXT NOT NULL,
  currency TEXT NOT NULL,
  country TEXT NOT NULL,
  device TEXT NOT NULL,
  channel TEXT NOT NULL,
  item TEXT,
  stock TEXT,
  surface TEXT,
  prior INTEGER,
  delta INTEGER,
  remaining INTEGER,
  detail TEXT,
  offer TEXT,
  seconds INTEGER,
  PRIMARY KEY(day,sid,doc,seq)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS shop_sample_expiry ON shop_sample(minute);
CREATE TABLE IF NOT EXISTS shop_hops (
  day TEXT NOT NULL,
  currency TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK(outcome IN ('complete','partial','rejected','error')),
  requests INTEGER NOT NULL,
  PRIMARY KEY(day,currency,outcome)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS shop_daily (
  day TEXT PRIMARY KEY,
  summary TEXT NOT NULL
) WITHOUT ROWID;

-- One current nonce per write bucket. No customer or device key.
CREATE TABLE IF NOT EXISTS shop_budget (
  utcday INTEGER NOT NULL,
  lane TEXT NOT NULL CHECK(lane IN ('events','hops')),
  admitted INTEGER NOT NULL,
  ticket TEXT NOT NULL,
  PRIMARY KEY(utcday,lane)
) WITHOUT ROWID;

-- Optional interaction totals. No dimension or contact is attached to a visitor.
-- The per-delivery receipt prevents a retransmission from increasing any sum.
CREATE TABLE IF NOT EXISTS shop_tally_receipt (
  utcday INTEGER NOT NULL,
  batch TEXT NOT NULL,
  ticket TEXT NOT NULL,
  PRIMARY KEY(utcday,batch)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS shop_tally (
  day TEXT NOT NULL,
  bucket INTEGER NOT NULL CHECK(bucket BETWEEN 0 AND 27),
  n INTEGER NOT NULL CHECK(n>=0),
  PRIMARY KEY(day,bucket)
) WITHOUT ROWID;
