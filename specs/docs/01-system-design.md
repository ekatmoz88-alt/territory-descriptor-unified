# Dossier Processing Workstation (ARM “Deshifrator”) — System Design and Logical Architecture

## Context

Dossier Processing Workstation (ARM “Deshifrator”) is an automated document-processing workstation comprising a stationary station and a mobile station. Its documented external context includes the departmental database (ВБД), PPO PAK as the named departmental information environment in the supplied materials, and gateway software (ПОШ ВБД).

The workstation complex and the external information system are kept as separate architecture boundaries. This document does not assert that every named external system is one deployed product or that every described interface was implemented in a specific build.

## Main subsystems

The ARM is described as two cooperating subsystems:

1. **Stationary station (ПОСС).**
2. **Mobile station (ПОМС).**

The broader functional description groups the software into:
- data pre-processing and event generation;
- data collection;
- interaction with external information systems.

These are functional groupings from the source, not necessarily separate executables or deployable services.

## ПОСС — stationary-station software components

The supplied specification lists:
- interaction with stationary-station information resources;
- dossier editing;
- document preview;
- document printing;
- font processing;
- comparison of generated and scanned documents;
- dossier import/export to and from the mobile station;
- data transformation for mobile/stationary exchange;
- preparation of data for ПОМС authorization.

## ПОМС — mobile-station software components

The mobile-station description includes:
- gateway authentication;
- dossier search using structured filters;
- dossier selection and export;
- import/export of dossier data;
- connection to ПОШ ВБД.

The exact executable and library boundaries require comparison with the source solution and deployment package.

## ПОШ ВБД — gateway role

The gateway mediates the mobile station's interaction with the departmental database. The technical requirements describe request translation, access to current reference data and consistency checking. The precise internal component inventory and protocol contracts are not fully specified in the supplied text.

## Workstation hardware and peripherals

The station equipment list includes:
- stationary document-processing workstation and its software;
- printer for document forms;
- scanner;
- uninterruptible power supply;
- laminator;
- monochrome laser printer with duplex unit;
- inkjet printer;
- machine-readable-zone recognition module;
- contactless card/document module;
- contact-card module;
- mobile station and its software;
- mobile floor-standing air conditioner.

The source does not provide exact device models, driver versions, interface standards or a one-to-one mapping of every peripheral to a software module.

## High-level data flow

1. ПОМС connects to ПОШ ВБД and searches the departmental database.
2. The user selects dossier data for processing at ПОСС.
3. ПОМС transforms the selected data into a transfer representation.
4. The file is moved through registered removable media to ПОСС.
5. ПОСС imports and transforms the file into editable dossier data.
6. The stationary user edits the dossier; changes are recorded in a log.
7. ПОСС exports the original dossier and change log back to ПОМС.
8. ПОМС compares the current VBD source data with the exported baseline.
9. If the source data is unchanged, the changes are submitted; otherwise import is aborted.

See [Data Exchange, Transfer Workflow and Formats](04-data-exchange.md) for the detailed sequence and open questions.

## Security and trust boundaries

The supplied security architecture describes separate trusted stationary and departmental database environments, with the mobile station treated as a transit/untrusted environment. Exchange between mobile and stationary stations is described as physical transfer using registered removable media. The exact trust-zone enforcement, cryptographic implementation and operational controls must be verified against the original technical-project revision and implementation evidence.

See [Trust Levels and Security Architecture](07-trust-levels-security-architecture.md).

## Related project areas and architecture boundaries

The supplied material also contains operational guidance for ARM PPZ/PVK. It belongs to the same overall project documentation set, but describes a distinct operational/reference area rather than a deployable component of the core workstation architecture. It is therefore documented separately without implying a runtime connection to the stationary, mobile or gateway contours.

## Evidence limitations

- Functional module lists are specification-level evidence, not proof of implementation.
- Hardware inventory does not identify actual installed devices.
- No exact protocol or physical topology is inferred beyond the documented removable-media workflow.
- The relationship between ПОМС/ПОСС and similarly named software projects must be verified against source and deployment artifacts.


## Additional component and equipment inventory

The supplied technical description enumerates ПОСС functions for information-resource interaction, dossier editing, document preview and printing, font processing, comparison of generated and scanned documents, dossier import/export, data transformation and preparation of ПОМС authorization data.

The mobile subsystem (ПОМС) performs structured search, dossier selection, export and interaction with ПОШ ВБД. The gateway mediates mobile access to the departmental database.

The workstation equipment list includes a stationary workstation, form printer, scanner, UPS, laminator, duplex monochrome laser printer, inkjet printer, MRZ-recognition module, contactless-card/document module, contact-card module, mobile station and mobile floor-standing air conditioner. Exact models, interfaces, driver versions and per-station ownership are not specified. See [Software Components and Workstation Equipment](09-components-and-workstation-equipment.md).


## Transport, cryptography and external-boundary clarification

The project materials mention HTTP/HTTPS and AES/GOST mechanisms. These are separate technical concerns: the use of HTTP(S) does not establish that SQL queries are transmitted directly over HTTP, and the available description does not establish which cryptographic mechanism protects each transfer stage.

The logical exchange described in the source is: ПОМС authenticates through ПОШ ВБД and searches the external data source; selected dossier data is exported to a transfer container; the container is moved to ПОСС using removable media; ПОСС processes the dossier and prepares a return package; the package is returned to ПОМС and submitted through the gateway.

For this project contour, PPO PAK, the departmental database (ВБД) and ПОШ ВБД must retain their documented system/component distinctions. Their exact deployment and interface relationships must be verified against the relevant technical-project revision. This page records logical design evidence, not proof that every specified mechanism was implemented in a particular build.
