-- participants table
CREATE TABLE participants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    college TEXT NOT NULL,
    email TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON participants FOR ALL USING (true) WITH CHECK (true);

-- projects table (auto-saved builder state)
CREATE TABLE projects (
    participant_id UUID PRIMARY KEY REFERENCES participants(id),
    project_data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON projects FOR ALL USING (true) WITH CHECK (true);

-- submissions table (locked snapshots)
CREATE TABLE submissions (
    participant_id UUID PRIMARY KEY REFERENCES participants(id),
    project_snapshot JSONB NOT NULL,
    status TEXT DEFAULT 'submitted',
    submitted_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON submissions FOR ALL USING (true) WITH CHECK (true);

-- scores table
CREATE TABLE scores (
    participant_id UUID PRIMARY KEY REFERENCES participants(id),
    scores JSONB NOT NULL,
    total INTEGER DEFAULT 0,
    scored_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON scores FOR ALL USING (true) WITH CHECK (true);
