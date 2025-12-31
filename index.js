/**
 * Project: Comparison of Data Serialization Formats (JSON, XML, Protobuf)
 * Author: Halmaoui Abdellah
 * Description: This script benchmarks the serialization and deserialization processes
 *              for JSON, XML, and Protocol Buffers, comparing file sizes and execution times.
 */

const fs = require('fs');
const convert = require('xml-js');
const protobuf = require('protobufjs');

// Constants for file names
const PROTO_FILE = 'employee.proto';
const JSON_FILE = 'data.json';
const XML_FILE = 'data.xml';
const PROTO_DATA_FILE = 'data.proto';

/**
 * Main function to execute the serialization comparison.
 */
async function runComparison() {
    try {
        // Load Protobuf definition
        const root = await protobuf.load(PROTO_FILE);
        const EmployeeList = root.lookupType('Employees');

        // Create initial data (Employee List)
        const employees = [
            { id: 1, name: 'Ali', salary: 9000 },
            { id: 2, name: 'Kamal', salary: 22000 },
            { id: 3, name: 'Amal', salary: 23000 }
        ];

        // Root object wrapper matching "Employees" message structure
        const jsonObject = { employee: employees };

        console.log("=== Starting Serialization Benchmark ===\n");

        // ---------------------------------------------------------
        // 1. JSON Serialization & Deserialization
        // ---------------------------------------------------------
        console.time('JSON encode');
        const jsonData = JSON.stringify(jsonObject);
        console.timeEnd('JSON encode');

        console.time('JSON decode');
        const jsonDecoded = JSON.parse(jsonData);
        console.timeEnd('JSON decode');

        // ---------------------------------------------------------
        // 2. XML Serialization & Deserialization
        // ---------------------------------------------------------
        const xmlOptions = {
            compact: true,
            ignoreComment: true,
            spaces: 0
        };

        console.time('XML encode');
        // Wrapping in <root> to ensure valid XML structure if needed, though 'employees' key acts as root here
        const xmlData = `<root>\n${convert.json2xml(jsonObject, xmlOptions)}\n</root>`;
        console.timeEnd('XML encode');

        console.time('XML decode');
        const xmlJson = convert.xml2json(xmlData, { compact: true });
        const xmlDecoded = JSON.parse(xmlJson);
        console.timeEnd('XML decode');

        // ---------------------------------------------------------
        // 3. Protocol Buffers Serialization & Deserialization
        // ---------------------------------------------------------
        // Verify payload against Protobuf schema
        const errMsg = EmployeeList.verify(jsonObject);
        if (errMsg) throw Error(`Protobuf verification error: ${errMsg}`);

        console.time('Protobuf encode');
        const message = EmployeeList.create(jsonObject);
        const buffer = EmployeeList.encode(message).finish();
        console.timeEnd('Protobuf encode');

        console.time('Protobuf decode');
        const decodedMessage = EmployeeList.decode(buffer);
        const protoDecoded = EmployeeList.toObject(decodedMessage);
        console.timeEnd('Protobuf decode');

        // ---------------------------------------------------------
        // 4. File Output
        // ---------------------------------------------------------
        fs.writeFileSync(JSON_FILE, jsonData);
        fs.writeFileSync(XML_FILE, xmlData);
        fs.writeFileSync(PROTO_DATA_FILE, buffer);

        console.log("\nFiles generated successfully.");

        // ---------------------------------------------------------
        // 5. Size Comparison
        // ---------------------------------------------------------
        const jsonFileSize = fs.statSync(JSON_FILE).size;
        const xmlFileSize = fs.statSync(XML_FILE).size;
        const protoFileSize = fs.statSync(PROTO_DATA_FILE).size;

        console.log("\n=== File Size Comparison ===");
        console.log(`JSON File Size (${JSON_FILE}) : ${jsonFileSize} bytes`);
        console.log(`XML File Size  (${XML_FILE})  : ${xmlFileSize} bytes`);
        console.log(`Proto File Size (${PROTO_DATA_FILE}): ${protoFileSize} bytes`);

    } catch (error) {
        console.error("An error occurred during comparisons:", error);
    }
}

// Execute the comparison
runComparison();
