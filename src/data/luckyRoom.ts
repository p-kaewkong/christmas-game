// What is hidden on the shelves. Exactly one of them is the treat.
export const SHELF_ITEMS = [
	{ x: 95, y: 470, color: 0xffd98a, line: "ลูกบอลคริสต์มาส... กินไม่ได้นะ" },
	{ x: 180, y: 470, color: 0xe05a5a, line: "ดาวประดับ ไม่ใช่ขนม!" },
	{ x: 265, y: 470, color: 0x90c98a, line: "ตุ๊กตานุ่มๆ แต่ลักกี้ไม่สนใจ" },
	{ x: 95, y: 555, color: 0x8ab4ff, line: "ถุงเท้าคริสต์มาส... ว่างเปล่า" },
	{ x: 180, y: 555, color: 0xc48aff, line: "หนังสือ ลักกี้อ่านไม่ออก" },
	{ x: 265, y: 555, color: 0xffffff, line: "", isTreat: true },
]

export const SHAKE_RADIUS = 130 // how close to Lucky the treat must be
export const FILL_PER_PIXEL = 1 / 1800 // shake about 1800 px in total
export const DRAIN_PER_SECOND = 0.1
