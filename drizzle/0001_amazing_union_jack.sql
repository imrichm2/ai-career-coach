CREATE TABLE `career_analyses` (
	`id` int AUTO_INCREMENT NOT NULL,
	`resumeId` int NOT NULL,
	`userId` int NOT NULL,
	`currentRole` varchar(255),
	`currentIndustry` varchar(255),
	`targetRole` varchar(255) NOT NULL,
	`targetIndustry` varchar(255) NOT NULL,
	`growthRate` varchar(50),
	`medianSalary` varchar(50),
	`skillsGap` text,
	`educationRequired` varchar(255),
	`educationCost` varchar(100),
	`educationDuration` varchar(100),
	`transitionPath` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `career_analyses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resumes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`originalFileName` varchar(255) NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`fileUrl` varchar(1024) NOT NULL,
	`parsedContent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `resumes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rewritten_resumes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`analysisId` int NOT NULL,
	`userId` int NOT NULL,
	`content` text NOT NULL,
	`targetRole` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rewritten_resumes_id` PRIMARY KEY(`id`)
);
