import data from "../../data/conversion.json";

export function validateFile(file: File): boolean {
    const allowedTypes = Object.keys(data);
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    if (!fileExtension || !allowedTypes.includes(fileExtension)) {
        return false;
    }


    // const maxSizeInBytes = 5 * 1024 * 1024; // 5MB

    // if (file.size > maxSizeInBytes) {
    //     alert('File size exceeds the maximum limit of 5MB.');
    //     return false;
    // }

    return true;
}