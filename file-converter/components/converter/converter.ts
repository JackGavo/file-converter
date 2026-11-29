import conversion from "../../data/conversion.json" ;

export function GetAvailableTypesForFile(file : File) {
    const fileType = file?.type;
    const fileExtension = file?.name.split(".").pop()?.toLowerCase();
}

export function ConvertFile() {}