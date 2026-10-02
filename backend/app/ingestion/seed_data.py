"""
Curated Official Regulatory Seed Corpus for the 3 MVP Domains:
1. Domestic Electrical Appliances (Electric Geysers / Water Heaters)
2. Toys & Children Products
3. Information Technology Equipment (CRS MeitY)
"""

MVP_REGULATORY_DOCUMENTS = [
    # Domain 1: Electric Geysers / Water Heaters
    {
        "document_title": "IS 2082:1993 - Stationary Storage Type Electric Water Heaters",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 2082:1993",
        "qco_number": "Electrical Appliances (Quality Control) Order",
        "product_category": "Domestic Electrical Appliances",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "1993-05-15",
        "effective_date": "Mandatory under QCO",
        "raw_content": """
Clause 1. Scope
1.1 This standard specifies safety, constructional and performance requirements for stationary storage type electric water heaters intended for household and similar purposes, of rated capacity up to and including 200 litres, for operation on ac supply at voltages not exceeding 250 V single-phase.

Clause 2. Definitions
2.1 Stationary Storage Water Heater: A water heater intended to be fastened to a support or secured in a position, where water is heated and stored at an operating pressure not exceeding the rated pressure.
2.2 Rated Pressure: The maximum water pressure in MPa at which the water heater is designed to operate.

Clause 3. General Safety Requirements
3.1 The appliances shall be constructed so that, in normal use, they operate without danger to persons or surroundings, especially regarding electrical shock, scalding, and bursting under hydrostatic pressure.
3.2 All internal components coming in contact with potable water shall not contaminate the water or leach toxic substances.

Clause 4. Hydrostatic Pressure Test
4.1 The container of unvented water heaters shall withstand a hydrostatic test pressure of 1.5 times the rated water pressure or 1.0 MPa (whichever is higher) for 15 minutes without any leakage, permanent deformation, or rupture.
4.2 Pressure relief valves and expansion valves must operate within 10% of their rated operating discharge pressure.

Clause 5. Thermal Efficiency and Standing Loss
5.1 Standing Loss: The electrical energy consumed per 24 hours to maintain the water temperature at 65°C ± 2°C when no water is drawn shall not exceed the limit specified in Table 1.
Table 1: Maximum Permissible Standing Loss per 24 Hours
| Rated Capacity (Litres) | Maximum Standing Loss (kWh/24h) |
| --- | --- |
| 10 | 0.480 |
| 15 | 0.540 |
| 25 | 0.650 |
| 35 | 0.760 |
| 50 | 0.880 |
5.2 Thermal Efficiency: The thermal efficiency of the water heater shall not be less than 95 percent.

Clause 6. Marking and Labeling
6.1 Each water heater shall be indelibly marked with:
a) Manufacturer's name or trademark;
b) Model and serial number;
c) Rated capacity in litres;
d) Rated wattage (W or kW) and voltage (230 V ac);
e) Rated pressure (MPa);
f) The BIS Standard Mark (ISI Mark) under Scheme-I license.
        """
    },
    {
        "document_title": "Electrical Appliances (Quality Control) Order - Domestic Appliances",
        "document_type": "quality_control_order",
        "source_url": "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
        "is_number": "IS 2082:1993",
        "qco_number": "Electrical Appliances (Quality Control) Order, 2023",
        "product_category": "Domestic Electrical Appliances",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "2023-03-05",
        "effective_date": "Enforced / Mandatory",
        "raw_content": """
Order 1. Title and Commencement
1.1 This Order may be called the Electrical Appliances (Quality Control) Order, 2023.
1.2 It shall come into force with immediate effect from the date of its publication in the Official Gazette.

Order 2. Compulsory Use of Standard Mark
2.1 Goods or articles specified in the Schedule shall conform to the corresponding Indian Standard IS 2082:1993 (Stationary Storage Type Electric Water Heaters) and IS 302-2-21 and shall bear the Standard Mark (ISI Mark) under a licence from the Bureau of Indian Standards as per Scheme-I of Schedule II of the Bureau of Indian Standards (Conformity Assessment) Regulations, 2018.
2.2 No person shall manufacture, import, distribute, sell, hire, lease, or store for sale any electrical appliance specified in the Schedule without the Standard Mark.

Order 3. Penalties for Contravention
3.1 Any person who contravenes any provision of this Order shall be punishable under the provisions of the Bureau of Indian Standards Act, 2016 (Act 11 of 2016), with imprisonment or fine or both.

Order 4. Exemptions
Provided that nothing in this Order shall apply to goods or articles manufactured domestically solely for export purposes, subject to compliance with the buyer's specifications.
        """
    },

    # Domain 2: Toys and Children Products
    {
        "document_title": "IS 9873 (Part 1):2019 - Safety Aspects of Toys: Mechanical and Physical Properties",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 9873 (Part 1):2019",
        "qco_number": "Toys (Quality Control) Order, 2020",
        "product_category": "Toys and Children Products",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "2019-11-20",
        "effective_date": "01-01-2021",
        "raw_content": """
Clause 1. Scope
1.1 This standard applies to toys intended for use by children under 14 years of age. It specifies safety requirements and methods of test for mechanical and physical properties of toys.

Clause 2. Small Parts and Choking Hazards
2.1 For toys intended for children under 36 months of age, toys and removable components of toys shall not fit entirely within the small parts cylinder (diameter 31.7 mm).
2.2 Any toy that presents a potential choking hazard for children between 36 months and 72 months must carry a conspicuous warning label: "WARNING: CHOKING HAZARD - Small parts. Not for children under 3 years."

Clause 3. Sharp Edges and Points
3.1 Accessible edges of toys shall not present an unreasonable risk of injury from laceration or puncture.
3.2 Testing procedures include the Sharp Edge Test (per clause 5.8) and Sharp Point Test (per clause 5.9) using calibrated contact probes.

Clause 4. Drop and Impact Strength Testing
4.1 Toys intended for children under 96 months shall be subjected to drop tests from a specified height onto a 4 mm thick steel plate backed by concrete:
- Children under 18 months: 5 drops from 138 cm ± 5 cm.
- Children 18 to 36 months: 4 drops from 93 cm ± 5 cm.
4.2 After drop and torque tests, no hazardous small parts, sharp points, or accessible battery compartments shall be released.

Clause 5. Chemical Migration (Cross-Reference to IS 9873 Part 3)
5.1 The migration of elements such as Lead (max 90 mg/kg), Cadmium (max 75 mg/kg), Arsenic (max 25 mg/kg), and Mercury (max 60 mg/kg) from toy materials shall not exceed established safety thresholds.
        """
    },
    {
        "document_title": "Toys (Quality Control) Order, 2020 - Mandatory Certification",
        "document_type": "quality_control_order",
        "source_url": "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
        "is_number": "IS 9873 (Part 1):2019",
        "qco_number": "Toys (Quality Control) Order, 2020",
        "product_category": "Toys and Children Products",
        "certification_scheme": "Scheme-I (Domestic) / FMCS (Foreign)",
        "publication_date": "2020-02-25",
        "effective_date": "01-01-2021",
        "raw_content": """
Order 1. Short Title and Commencement
1.1 This Order may be called the Toys (Quality Control) Order, 2020.
1.2 It came into force on the 1st day of January, 2021.

Order 2. Conformity Assessment and Standard Mark
2.1 All toys (whether electric or non-electric) designed or clearly intended for use in play by children under 14 years of age shall conform to the Primary Indian Standards:
a) IS 9873 (Part 1): Safety aspects related to mechanical and physical properties;
b) IS 9873 (Part 2): Flammability;
c) IS 9873 (Part 3): Migration of certain elements;
d) IS 9873 (Part 4): Swings, slides, and similar activity toys;
e) IS 9873 (Part 7): Finger paints;
f) IS 9873 (Part 9): Certain phthalates esters in toys;
g) IS 15644:2006: Safety of electric toys (for battery or mains-powered toys).
2.2 Toys shall bear the Standard Mark (ISI Mark) under a licence from BIS as per Scheme-I of Schedule-II of the BIS (Conformity Assessment) Regulations, 2018.

Order 3. Special Provisions for Foreign Manufacturers
3.1 Foreign manufacturers exporting toys to India must obtain certification under the Foreign Manufacturers Certification Scheme (FMCS / Scheme-I), including physical factory inspection by BIS auditors.

Order 4. Exemptions
4.1 Provided that toys manufactured and registered by artisans registered with the Development Commissioner (Handicrafts) shall be exempt from the requirement of licensing subject to verified compliance.
        """
    },

    # Domain 3: Information Technology Goods & Electronics (CRS)
    {
        "document_title": "IS/IEC 62368-1:2023 - Audio/Video, Information and Communication Technology Equipment",
        "document_type": "standard_specification",
        "source_url": "https://www.crsbis.in/",
        "is_number": "IS/IEC 62368-1:2023",
        "qco_number": "MeitY Compulsory Registration Order",
        "product_category": "Electronics & IT Goods",
        "certification_scheme": "Compulsory Registration Scheme (CRS)",
        "publication_date": "2023-08-10",
        "effective_date": "Enforced / Mandatory",
        "raw_content": """
Clause 1. Scope and Field of Application
1.1 This standard applies to the safety of electrical and electronic equipment within the field of audio, video, information and communication technology, and business and office machines with a rated voltage not exceeding 600 V.
1.2 Products covered include laptop computers, tablets, LED/LCD displays, smart televisions, server racks, and power adapters.

Clause 2. Energy Source Classifications
2.1 Energy sources are classified into Class 1 (safe to touch), Class 2 (may cause pain but unlikely injury), and Class 3 (hazardous, can cause severe injury or fire).
2.2 Safeguards are mandatory between hazardous Class 3 energy sources and accessible parts.

Clause 3. Electric Shock Protection
3.1 Equipment shall provide basic safeguards and supplementary safeguards against electrical shock under normal operating conditions and single-fault conditions.
3.2 Insulation resistance between primary circuits and protective earth shall exceed 2 MΩ when measured at 500 V dc.

Clause 4. Thermal Burns and Fire Hazard
4.1 Maximum temperatures of touchable outer surfaces under maximum rated operating load shall not exceed 70°C for metallic surfaces and 85°C for non-metallic enclosures.
4.2 Printed circuit boards and fire enclosures must comply with flammability ratings V-0 or V-1 per standard test protocols.
        """
    },
    {
        "document_title": "MeitY Electronics & IT Goods (Compulsory Registration Scheme) Order",
        "document_type": "quality_control_order",
        "source_url": "https://www.crsbis.in/",
        "is_number": "IS/IEC 62368-1:2023",
        "qco_number": "Electronics and Information Technology Goods (Compulsory Registration) Order",
        "product_category": "Electronics & IT Goods",
        "certification_scheme": "Compulsory Registration Scheme (CRS)",
        "publication_date": "2021-03-18",
        "effective_date": "Enforced",
        "raw_content": """
Order 1. Mandate for Compulsory Registration
1.1 No person shall manufacture, import, store for sale, or sell electronic goods listed under the Schedule without obtaining Registration from the Bureau of Indian Standards (BIS).
1.2 Products must conform to the applicable Indian Standards (including IS 13252 Part 1 and IS/IEC 62368-1) and bear the Standard Mark displaying the unique Registration number (R-XXXXXXXX).

Order 2. Registration Procedure (Scheme-II)
2.1 Unlike Scheme-I (ISI Mark), Scheme-II does not require an initial on-site factory audit by BIS before grant of registration.
2.2 The applicant must submit a valid test report issued by a BIS-recognized / NABL-accredited test laboratory located in India.
2.3 The test report must be less than 90 days old at the date of online submission on the CRS-BIS portal.
2.4 Validity: Registration is granted for two years and can be renewed upon application and declaration of conformity.

Order 3. Scope of Covered Products
Covered items include Laptops, Tablets, Smart Phones, LED Monitors, Smart Watches, Point-of-Sale (POS) Terminals, Power Adapters, and Lithium-ion Batteries (IS 16046).
        """
    },

    # Certification Procedures and Testing Manuals
    {
        "document_title": "BIS Scheme-I Product Certification Licensing Procedure & Factory Audits",
        "document_type": "certification_scheme_manual",
        "source_url": "https://www.manakonline.in/",
        "is_number": "Scheme-I General Guidelines",
        "qco_number": "BIS Conformity Assessment Regulations, 2018",
        "product_category": "Licensing & Conformity Assessment",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "2021-04-10",
        "effective_date": "Active",
        "raw_content": """
Stage 1. Online Application Filing
1.1 Domestic manufacturers apply via the Manakonline e-BIS portal (Form V) with requisite application fee, manufacturing premise layout, machinery details, and in-house testing equipment list.

Stage 2. In-House Testing Laboratory Requirements
2.1 The manufacturer must have an operational in-house testing laboratory equipped with all calibrated instruments required by the Scheme of Testing and Inspection (STI) of the relevant Indian Standard.
2.2 Testing personnel must possess appropriate technical qualifications.

Stage 3. Factory Audit and Verification
3.1 A designated BIS inspecting officer visits the manufacturing facility to verify production capability, quality control system, and in-house testing facilities.
3.2 Independent samples are drawn from the production line or warehouse for testing in an independent BIS-recognized NABL laboratory.

Stage 4. Grant of License and Standard Mark
4.1 If the factory audit report is satisfactory and test results conform in all respects to the Indian Standard, BIS grants the Certificate of License (CM/L number).
4.2 The manufacturer is authorized to affix the ISI Mark with the unique license number on each conforming unit.
        """
    },
    {
        "document_title": "BIS Laboratory Recognition Scheme (LRS 2020) & Testing Scope",
        "document_type": "testing_manual",
        "source_url": "https://lims.bis.gov.in/",
        "is_number": "LRS Guidelines 2020",
        "qco_number": "BIS Lab Recognition Scheme",
        "product_category": "Product Testing and Laboratory Facilities",
        "certification_scheme": "Scheme-I / LRS / CRS",
        "publication_date": "2020-06-23",
        "effective_date": "Active",
        "raw_content": """
Clause 1. Laboratory Recognition Criteria
1.1 Any testing laboratory operating in India seeking recognition under the BIS Laboratory Recognition Scheme (LRS 2020) must be accredited by NABL according to ISO/IEC 17025 for the specific Indian Standards applied for.
1.2 The laboratory must maintain automated test data logging compatible with the BIS Laboratory Information Management System (LIMS).

Clause 2. Testing Turnaround Times & Sample Handling
2.1 Testing turnaround times for electrical appliances: 15 to 30 working days from receipt of intact sealed sample.
2.2 Testing turnaround times for toys (mechanical, flammability, and heavy element migration): 10 to 20 working days.
2.3 Testing turnaround times for electronics and IT equipment: 15 to 25 working days.

Clause 3. List of Recognized Testing Nodes
a) BIS Central Laboratory: Sahibabad (Ghaziabad, UP) - Full electrical and mechanical testing capabilities.
b) Western Regional Laboratory: Mumbai (Maharashtra).
c) Southern Regional Laboratory: Chennai (Tamil Nadu).
d) Eastern Regional Laboratory: Kolkata (West Bengal).
e) Northern Regional Laboratory: Mohali / Chandigarh.
f) Over 250+ NABL accredited private and government commercial laboratories recognized under LRS 2020.
        """
    },
    # Additional Standards for Extended Coverage & Cross-Standard Resolution
    {
        "document_title": "IS 15644:2006 - Safety of Electric Toys",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 15644:2006",
        "qco_number": "Toys (Quality Control) Order, 2020",
        "product_category": "Toys and Children Products",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "2006-11-20",
        "effective_date": "Mandatory under Toys QCO 2020",
        "raw_content": """
Clause 1. Scope
1.1 This standard specifies safety requirements for toys having at least one function dependent on electricity, battery-operated electric toy cars, electric trains, and interactive educational electronic toys, powered from a supply of rated voltage not exceeding 24 V.
Clause 2. Battery-Operated Electric Toys Requirements
2.1 Battery compartments must be secured with screws or require a tool to open so that batteries are not accessible to young children without adult supervision.
2.2 Battery-operated toys must not emit toxic fumes or leak electrolyte under normal operating or abnormal stall conditions.
Clause 3. Electrical and Thermal Hazards
3.1 Surface temperatures of any accessible handle or button shall not exceed 60°C for metallic parts or 75°C for non-metallic parts during continuous operation.
3.2 Laser and LED emissions in toys must conform to Class 1 radiation safety limits under IEC 60825-1 to protect children's vision.
        """
    },
    {
        "document_title": "IS 13252 (Part 1):2010 - Information Technology Equipment - Safety - General Requirements",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 13252 (Part 1):2010",
        "qco_number": "Electronics and Information Technology Goods (CRO) Order",
        "product_category": "Electronics & IT Goods",
        "certification_scheme": "Scheme-II (CRS)",
        "publication_date": "2010-08-15",
        "effective_date": "Mandatory under MeitY CRO (transitioned to IS/IEC 62368-1)",
        "raw_content": """
Clause 1. Scope and Covered Equipment
1.1 This standard is applicable to mains-powered or battery-powered information technology equipment, including personal computers, laptops, notebooks, tablets, display terminals, power adapters, and battery chargers.
Clause 2. Safety Requirements and Hazards
2.1 Prevention of electric shock: Hazardous voltages must not be accessible during routine operation or maintenance.
2.2 Fire protection: Flammability rating of enclosures and printed circuit boards must be minimum V-1 or V-0 under UL 94 / IEC 60695.
Clause 3. Transition to Harmonized Standard
3.1 Note: Bureau of Indian Standards has adopted IS/IEC 62368-1:2023 as the hazard-based safety standard superseding IS 13252 (Part 1):2010 with a defined sunset timeline for existing CRS registrants.
        """
    },
    {
        "document_title": "IS 12330:1988 - Specification for 53 Grade Sulphate Resisting Portland Cement",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 12330:1988",
        "qco_number": "Cement (Quality Control) Order",
        "product_category": "Cement and Concrete",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "1988-12-15",
        "effective_date": "Mandatory under Cement QCO",
        "raw_content": """
Clause 1. Scope
1.1 This standard covers requirements for manufacture and chemical and physical specifications of 53 grade sulphate resisting portland cement (SRPC).
Clause 2. Chemical Requirements
2.1 The tricalcium aluminate (C3A) content shall not exceed 5.0 percent by mass to provide high resistance to sulphate attack from soil and marine water.
2.2 Total loss on ignition shall not exceed 4.0 percent.
Clause 3. Compressive Strength Requirements
3.1 The 72-hour compressive strength shall be not less than 27 MPa.
3.2 The 168-hour (7 days) compressive strength shall be not less than 37 MPa.
3.3 The 672-hour (28 days) compressive strength shall be not less than 53 MPa.
        """
    },
    {
        "document_title": "IS 302-2-21 - Safety of Household Electrical Appliances: Storage Water Heaters",
        "document_type": "standard_specification",
        "source_url": "https://standards.bis.gov.in/",
        "is_number": "IS 302-2-21",
        "qco_number": "Electrical Appliances (Quality Control) Order",
        "product_category": "Domestic Electrical Appliances",
        "certification_scheme": "Scheme-I (ISI Mark)",
        "publication_date": "2018-05-10",
        "effective_date": "Mandatory under Electrical Appliances QCO",
        "raw_content": """
Clause 1. Scope
1.1 This standard deals with the safety of electric stationary storage water heaters for household and similar purposes, their rated voltage being not more than 250 V for single-phase appliances.
Clause 2. Electrical Safety & Protection
2.1 All water heaters must provide double insulation or reliable earthing terminal to eliminate shock hazards.
2.2 Thermostats and thermal cut-outs must be non-self-resetting upon reaching over-temperature limits (Clause 19 abnormal operation).
        """
    }
]

