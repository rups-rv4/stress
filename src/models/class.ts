// Razred in njegovi člani so shranjeni v classes/{koda} in
// classes/{koda}/members/{uid}. Na lestvici so samo javni podatki.
export interface ClassInfo {
	code: string;
	name: string;
	createdBy: string;
}

export interface ClassMember {
	userId: string;
	displayName: string;
	avatar: string;
	xpWeek: number; // XP, zbrane v tednu weekStart
	weekStart: string; // ponedeljek tega tedna, YYYY-MM-DD
}
