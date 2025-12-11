import { Student, ClassFeeStructure, SchoolSettings } from "../types";
import { INITIAL_STUDENTS, INITIAL_CLASSES, INITIAL_SETTINGS } from "../constants";

// Helper to check if we are in Google Apps Script environment
const isGasEnvironment = () => {
    return typeof window !== 'undefined' && (window as any).google && (window as any).google.script;
};

export const loadData = async (): Promise<{ students: Student[], classes: ClassFeeStructure[], settings: SchoolSettings }> => {
    // 1. If in GAS environment, fetch from Server
    if (isGasEnvironment()) {
        return new Promise((resolve, reject) => {
            (window as any).google.script.run
                .withSuccessHandler((response: string) => {
                    try {
                        const parsed = JSON.parse(response);
                        // Ensure settings exist if older data structure is loaded
                        const loadedSettings = parsed.settings || INITIAL_SETTINGS;
                        
                        if (parsed.students.length === 0 && parsed.classes.length === 0) {
                             resolve({ students: INITIAL_STUDENTS, classes: INITIAL_CLASSES, settings: INITIAL_SETTINGS });
                        } else {
                             resolve({ ...parsed, settings: loadedSettings });
                        }
                    } catch (e) {
                        console.error("Error parsing server data", e);
                        resolve({ students: [], classes: [], settings: INITIAL_SETTINGS });
                    }
                })
                .withFailureHandler((error: any) => {
                    console.error("Server load failed", error);
                    reject(error);
                })
                .loadDataFromSheet();
        });
    }

    // 2. Fallback to LocalStorage (Development Mode)
    try {
        const storedStudents = localStorage.getItem('ggvm_students_data_v1');
        const storedClasses = localStorage.getItem('ggvm_classes_data_v1');
        const storedSettings = localStorage.getItem('ggvm_settings_data_v1');
        
        return {
            students: storedStudents ? JSON.parse(storedStudents) : INITIAL_STUDENTS,
            classes: storedClasses ? JSON.parse(storedClasses) : INITIAL_CLASSES,
            settings: storedSettings ? JSON.parse(storedSettings) : INITIAL_SETTINGS
        };
    } catch (error) {
        console.error("Failed to load local data", error);
        return { students: INITIAL_STUDENTS, classes: INITIAL_CLASSES, settings: INITIAL_SETTINGS };
    }
};

export const saveData = async (students: Student[], classes: ClassFeeStructure[], settings: SchoolSettings) => {
    const payload = JSON.stringify({ students, classes, settings });

    // 1. If in GAS environment, send to Server
    if (isGasEnvironment()) {
        (window as any).google.script.run
            .withSuccessHandler((res: string) => console.log("Saved to Sheets:", res))
            .withFailureHandler((err: any) => console.error("Save failed:", err))
            .saveDataToSheet(payload);
        return;
    }

    // 2. Fallback to LocalStorage
    try {
        localStorage.setItem('ggvm_students_data_v1', JSON.stringify(students));
        localStorage.setItem('ggvm_classes_data_v1', JSON.stringify(classes));
        localStorage.setItem('ggvm_settings_data_v1', JSON.stringify(settings));
        console.log("Saved to LocalStorage");
    } catch (error) {
        console.error("Failed to save local data", error);
    }
};