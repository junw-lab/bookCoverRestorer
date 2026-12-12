const fileInput = document.querySelector("input[type=file]")
const output = document.querySelector("#output")

fileInput.addEventListener("change", async () => {
    files = fileInput.files
    if (files.length == 0) {
        output.textContent = 'Nothing uploaded yet...'
    } else {
        const lines = []
        for (const file of files){
            const dot = file.name.lastIndexOf(".")
            const extension = file.name.slice(dot + 1)
            // Intend to use an API to find the proper title and author
            const fileName = file.name.slice(0, dot)
            lines.push(`${fileName} | ${file.size} bytes | ${extension}`)
        }
        output.textContent = `Files:\n${lines.join("\n")}`
        
    }
})