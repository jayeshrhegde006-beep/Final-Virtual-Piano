export interface MidiNote {
    time: number;
    note: string;
    isRelease?: boolean;
}

export class MidiToPianoConverter {
    private virtualPianoScale = "1!2@34$5%6^78*9(0qQwWeErtTyYuiIoOpPasSdDfgGhHjJklLzZxcCvVbBnm".split("");

    public parseMidi(buffer: ArrayBuffer): MidiNote[] {
        const data = new Uint8Array(buffer);
        let offset = 0;

        // Simple header check
        if (data[0] !== 0x4D || data[1] !== 0x54 || data[2] !== 0x68 || data[3] !== 0x64) {
            throw new Error("Invalid MIDI file header");
        }

        offset = 8; // Skip MThd header and length
        const format = (data[offset] << 8) | data[offset + 1];
        const tracksCount = (data[offset + 2] << 8) | data[offset + 3];
        const division = (data[offset + 4] << 8) | data[offset + 5];
        offset += 6;

        let tempo = 500000; // Default 120 BPM
        const allNotes: { time: number; note: string; isRelease: boolean }[] = [];

        for (let t = 0; t < tracksCount; t++) {
            // Find MTrk
            while (offset < data.length) {
                if (data[offset] === 0x4D && data[offset + 1] === 0x54 && data[offset + 2] === 0x72 && data[offset + 3] === 0x6B) {
                    break;
                }
                offset++;
            }

            if (offset >= data.length) break;

            offset += 4;
            const trackLength = (data[offset] << 24) | (data[offset + 1] << 16) | (data[offset + 2] << 8) | data[offset + 3];
            offset += 4;

            const trackEnd = offset + trackLength;
            let currentTime = 0;
            let runningStatus = 0;

            while (offset < trackEnd) {
                // Read Delta Time
                let deltaTime = 0;
                while (true) {
                    const byte = data[offset++];
                    deltaTime = (deltaTime << 7) | (byte & 0x7F);
                    if (!(byte & 0x80)) break;
                }
                currentTime += deltaTime;

                let status = data[offset++];
                if (!(status & 0x80)) {
                    status = runningStatus;
                    offset--;
                } else {
                    runningStatus = status;
                }

                const type = status >> 4;
                const channel = status & 0x0F;

                if (status === 0xFF) {
                    const metaType = data[offset++];
                    const len = this.readVarInt(data, offset);
                    offset = len.newOffset;

                    if (metaType === 0x51) { // Set Tempo
                        tempo = (data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2];
                    } else if (metaType === 0x2F) { // End of Track
                        offset = trackEnd;
                        break;
                    }
                    offset += len.value;
                } else if (status >= 0xF0 && status <= 0xF7) {
                    const len = this.readVarInt(data, offset);
                    offset = len.newOffset + len.value;
                } else if (type === 0x9 || type === 0x8) { // Note On / Off
                    const note = data[offset++];
                    const velocity = data[offset++];
                    const isNoteOn = (type === 0x9 && velocity > 0);

                    const pianoKey = this.mapMidiToPiano(note);
                    allNotes.push({
                        time: currentTime / division,
                        note: pianoKey,
                        isRelease: !isNoteOn
                    });
                } else if (type === 0xA || type === 0xB || type === 0xE) {
                    offset += 2;
                } else if (type === 0xC || type === 0xD) {
                    offset += 1;
                }
            }
        }

        return allNotes.sort((a, b) => a.time - b.time);
    }

    private readVarInt(data: Uint8Array, offset: number) {
        let value = 0;
        while (true) {
            const byte = data[offset++];
            value = (value << 7) | (byte & 0x7F);
            if (!(byte & 0x80)) break;
        }
        return { value, newOffset: offset };
    }

    private mapMidiToPiano(midiNote: number): string {
        let map = midiNote - 23 - 12 - 1;
        while (map >= this.virtualPianoScale.length) map -= 12;
        while (map < 0) map += 12;
        return this.virtualPianoScale[map];
    }

    public generateSheet(notes: MidiNote[]): string {
        const activeNotes = notes.filter(n => !n.isRelease);
        let result = "";
        let lastTime = -1;
        let chord: string[] = [];

        activeNotes.forEach((n, i) => {
            if (Math.abs(n.time - lastTime) < 0.01) {
                chord.push(n.note);
            } else {
                if (chord.length > 0) {
                    result += chord.length > 1 ? `[${chord.join("")}] ` : `${chord[0]} `;
                    if (i % 32 === 0) result += "\n\n";
                    else if (i % 8 === 0) result += "\n";
                }
                chord = [n.note];
                lastTime = n.time;
            }
        });

        if (chord.length > 0) {
            result += chord.length > 1 ? `[${chord.join("")}]` : chord[0];
        }

        return result;
    }
}
