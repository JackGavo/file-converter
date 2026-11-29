import conversion from "../../data/conversion.json" ;

export function GetAvailableTypesForFile(file: File): string[] {
    const fileExtension = file.name.split(".").pop()?.toLowerCase();

    return conversion[fileExtension as keyof typeof conversion] ?? [];
}

export function ConvertFile() {}