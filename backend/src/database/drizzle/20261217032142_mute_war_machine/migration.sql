CREATE TABLE `jwks` (
	`id` varchar(36) PRIMARY KEY,
	`public_key` text NOT NULL,
	`private_key` text NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	`expires_at` timestamp(3),
	`alg` text,
	`crv` text
);
