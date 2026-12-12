const fileInput = document.querySelector("input[type=file]")
const output = document.querySelector("#output")

fileInput.addEventListener("change", async () => {
    const files = fileInput.files

    if (files.length == 0) {
        output.textContent = 'Nothing uploaded yet...'
    } else {
        const lines = []
        for (const file of files) {
            const dot = file.name.lastIndexOf(".")
            // Intend to use an API to find the proper title and author
            const fileName = file.name.slice(0, dot)
            const extension = file.name.slice(dot + 1)
            if (file.size != 0) {
                console.log("File: ", file)
                const zip = new JSZip();
                const loadFile = await zip.loadAsync(file)
                console.log(loadFile)
                const dot = file.name.lastIndexOf(".")
                lines.push(`${fileName} | ${file.size} bytes | ${extension}`)
            } else {
                lines.push(`Invalid entry. Possibly corrupted? ${file.size} bytes`)
            }
            
        }
        const numberedLines = lines.map((line, index) => `${index + 1}. ${line}`)
        output.textContent = `Files:\n${numberedLines.join("\n")}`

    }
})