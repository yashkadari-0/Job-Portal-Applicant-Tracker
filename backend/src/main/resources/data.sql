INSERT IGNORE INTO users (id, full_name, email, password, role) VALUES
(1, 'Sample Recruiter', 'recruiter@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_RECRUITER'),
(2, 'Sample Candidate', 'candidate@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ROLE_CANDIDATE');

INSERT IGNORE INTO jobs (id, recruiter_id, title, company, location, skills, salary_range, description) VALUES
(1, 1, 'Software Engineer', 'Northstar Labs', 'Remote', 'Java, Spring Boot, SQL', '$100,000 - $140,000', 'Build reliable services and collaborate with a thoughtful product engineering team.'),
(2, 1, 'Product Designer', 'Northstar Labs', 'New York, NY', 'Figma, Research, Prototyping', '$90,000 - $125,000', 'Shape accessible product experiences from early discovery through delivery.');